from copy import deepcopy
from datetime import date
from decimal import Decimal
from unittest.mock import Mock

import pytest
from django.core.management import call_command
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIClient

from knowledge.models import DataChangeEvent, DataIngestionRun, DataQualityIssue, DataSource, RawDataSnapshot
from pipelines.connectors.loans import import_loan_terms, parse_loan_page, refresh_loan
from pipelines.http import HttpFetchResult, PipelineFetchError
from pipelines.tasks import scan_catalog_freshness
from planning.loan_catalog import loan_definitions, loan_freshness, loan_source, seed_loan_catalog
from planning.loan_serializers import validated_loan_terms
from planning.models import InvestmentProduct, ProductRateSnapshot, StagedProductUpdate
from planning.product_pipeline_services import (
    approve_staged_product_update,
    publish_staged_product_update,
    refresh_product_freshness,
)


@pytest.fixture(autouse=True)
def today(monkeypatch):
    monkeypatch.setattr("django.utils.timezone.localdate", lambda: date(2026, 9, 7))


@pytest.fixture
def loans(db, settings, tmp_path):
    seed_loan_catalog(enable_refresh=True)
    items = loan_definitions()
    settings.BASE_DIR = tmp_path  # Raw snapshots stay in temporary test storage.
    return items


def terms_for(item):
    return {**deepcopy(item["terms"]), "source_url": item["source_url"], "checked_on": item["checked_on"]}


def page_for(item, *, maximum="12000000"):
    return f"""<html><body><nav>Unrelated rate 99%</nav>
    <h1>{item['start_marker']}</h1>
    <p>Minimum loan amount of Ksh 50,000</p><p>Maximum loan amount: KES {maximum}</p>
    <p>Maximum term of up to 132 months</p><p>Terms are subject to lender approval.</p>
    <script>rate = 500;</script><h2>{item['end_marker']}</h2></body></html>""".encode()


def client_for(item, body):
    return Mock(get=Mock(return_value=HttpFetchResult(body, "text/html", item["source_url"], {})))


def test_seed_is_idempotent_and_does_not_overwrite_reviews(db):
    assert seed_loan_catalog(enable_refresh=True) == {"created": 5, "unchanged": 0, "sources_enabled": 1}
    product = InvestmentProduct.objects.get(slug="kcb-m-pesa-loan")
    original_date = product.last_verified_at
    product.loan_terms["fees_notes"] = "Reviewed correction retained"
    product.save()
    assert seed_loan_catalog()["unchanged"] == 5
    product.refresh_from_db()
    assert product.loan_terms["fees_notes"] == "Reviewed correction retained"
    assert product.last_verified_at == original_date
    assert ProductRateSnapshot.objects.count() == 0
    assert DataChangeEvent.objects.filter(object_type="LoanTerms").count() == 5
    assert DataSource.objects.filter(is_active=True).count() == 1


def test_seed_dry_run_writes_nothing(db):
    assert seed_loan_catalog(dry_run=True)["created"] == 5
    assert InvestmentProduct.objects.count() == DataSource.objects.count() == 0


@pytest.mark.parametrize(
    "field,value",
    [
        ("minimum_amount", "-1"),
        ("maximum_amount", "1"),
        ("maximum_term_months", 0),
        ("advertised_rate", "NaN"),
        ("advertised_rate", "Infinity"),
        ("checked_on", "2027-01-01"),
        ("source_url", "http://localhost/"),
    ],
)
def test_invalid_terms_rejected(field, value):
    terms = terms_for(loan_definitions()[0])
    terms[field] = value
    with pytest.raises(ValidationError):
        validated_loan_terms(terms)


def test_parser_only_reads_product_section():
    item = loan_definitions()[3]
    terms, evidence = parse_loan_page(page_for(item), item, "2026-09-07")
    assert terms["maximum_amount"] == "12000000.00"
    assert terms["advertised_rate"] is None
    assert "99%" not in evidence and "500;" not in evidence


@pytest.mark.parametrize("body", [b"<html>Access denied</html>", b"", b"<html>Minimum loan amount of Ksh 1</html>"])
def test_layout_drift_fails_closed(body):
    with pytest.raises(ValueError):
        parse_loan_page(body, loan_definitions()[3], "2026-09-07")


def test_conflicting_numeric_values_fail_closed():
    item = loan_definitions()[3]
    content = page_for(item).replace(b"Terms are", b"Maximum loan amount: KES 500000 Terms are")
    with pytest.raises(ValueError, match="conflicting"):
        parse_loan_page(content, item, "2026-09-07")


def test_refresh_stages_then_requires_approval_and_is_idempotent(loans):
    item = loans[3]
    product = InvestmentProduct.objects.get(slug=item["slug"])
    client = client_for(item, page_for(item))
    result = refresh_loan(item, http_client=client)
    assert result["status"] == "needs_review"
    product.refresh_from_db()
    assert product.loan_terms["maximum_amount"] == "10000000.00"
    update = StagedProductUpdate.objects.get(product=product)
    assert not publish_staged_product_update(update, auto_approve=True)
    assert refresh_loan(item, http_client=client)["unchanged"] == 1
    assert StagedProductUpdate.objects.count() == 1
    approve_staged_product_update(update, reason="Checked provider evidence")
    assert publish_staged_product_update(update)
    assert not publish_staged_product_update(update)
    product.refresh_from_db()
    assert product.loan_terms["maximum_amount"] == "12000000.00"
    assert product.minimum_amount == Decimal("50000")
    assert ProductRateSnapshot.objects.count() == 0


def test_superseded_update_cannot_publish(loans):
    item = loans[3]
    refresh_loan(item, http_client=client_for(item, page_for(item)))
    old = StagedProductUpdate.objects.latest("id")
    refresh_loan(item, http_client=client_for(item, page_for(item, maximum="11000000")))
    approve_staged_product_update(old)
    assert not publish_staged_product_update(old)


def test_disabled_source_does_not_fetch(loans):
    client = Mock()
    assert refresh_loan(loans[0], http_client=client)["status"] == "inactive"
    client.get.assert_not_called()


def test_failures_preserve_terms_and_dates_and_record_issue(loans):
    item = loans[3]
    product = InvestmentProduct.objects.get(slug=item["slug"])
    previous = product.loan_terms.copy()
    result = refresh_loan(item, http_client=Mock(get=Mock(side_effect=PipelineFetchError("Source unavailable"))))
    assert result["status"] == "failed"
    product.refresh_from_db()
    assert product.loan_terms == previous
    assert DataQualityIssue.objects.count() == 1
    assert StagedProductUpdate.objects.count() == 0


def test_refresh_dry_run_has_no_writes(db):
    item = loan_definitions()[3]
    assert refresh_loan(item, dry_run=True, http_client=client_for(item, page_for(item)))["status"] == "preview"
    assert DataSource.objects.count() == DataIngestionRun.objects.count() == RawDataSnapshot.objects.count() == 0


def test_freshness_depends_on_reviewed_terms_not_yield(loans):
    product = InvestmentProduct.objects.get(slug=loans[3]["slug"])
    product.loan_terms["checked_on"] = "2026-07-01"
    product.save()
    scan_catalog_freshness()
    product.refresh_from_db()
    assert product.freshness_status == "stale"
    refresh_product_freshness()
    product.refresh_from_db()
    assert product.freshness_status == "stale"
    assert loan_freshness("2026-09-01") == "fresh"
    assert loan_freshness("2026-08-20") == "acceptable"


def test_manual_import_is_staged_and_source_bound(db, settings, tmp_path):
    seed_loan_catalog()
    item = loan_definitions()[0]
    result = import_loan_terms(item["slug"], terms_for(item))
    assert result["status"] == "needs_review"
    assert import_loan_terms(item["slug"], terms_for(item))["unchanged"] == 1
    assert not publish_staged_product_update(StagedProductUpdate.objects.get(), auto_approve=True)
    with pytest.raises(ValueError, match="provider URL"):
        import_loan_terms(item["slug"], {**terms_for(item), "source_url": "https://example.com"})


def test_loans_public_api_contains_terms_not_yields(loans):
    client = APIClient()
    response = client.get("/api/marketplace/products/?product_type=loan")
    assert response.status_code == 200
    assert response.data["count"] == 5
    for product in response.data["results"]:
        assert product["annual_yield"] is None
        assert product["current_rate"] is None
        assert product["loan_terms"]["missing_fields"]
        assert "internal_notes" not in product
    detail = client.get(f"/api/marketplace/products/{loans[2]['slug']}/")
    assert detail.status_code == 200
    assert detail.data["loan_terms"]["advertised_rate"] == "8.800"


def test_loans_cannot_use_investment_simulations(loans):
    from planning.services import resolve_product_rate
    from planning.simulation_engine import resolve_rate

    product = InvestmentProduct.objects.get(slug=loans[0]["slug"])
    with pytest.raises(ValidationError):
        resolve_rate(product, "optimistic", None)
    with pytest.raises(ValidationError):
        resolve_product_rate(product=product, rate_mode="user_custom", custom_rate=Decimal("10"))


def test_loans_are_not_offered_as_investment_assets(loans):
    from planning.views import _published_products

    client = APIClient()
    response = client.get("/api/products/?product_type=loan")
    assert response.status_code == 200
    results = response.data.get("results", []) if isinstance(response.data, dict) else response.data
    assert results == []
    assert client.get(f"/api/products/{loans[0]['slug']}/").status_code == 404
    assert not _published_products().filter(product_type="loan").exists()
    response = client.post(
        "/api/simulations/category-compare/",
        {"amount": "10000", "timeline_months": 12, "product_type": "loan"},
        format="json",
    )
    assert response.status_code == 201
    assert response.data["results"] == []


def test_seed_command_does_not_reenable_manually_disabled_sources(db):
    seed_loan_catalog(enable_refresh=True)
    source = loan_source(loan_definitions()[3])
    source.is_active = False
    source.save()
    call_command("seed_kenyan_loans")
    source.refresh_from_db()
    assert not source.is_active
