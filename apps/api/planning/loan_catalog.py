"""Reviewed loan facts. Seed never overwrites existing editorial or refreshed products."""

from datetime import datetime, time
from pathlib import Path

import yaml
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from catalog.models import ProductCategory, Provider
from knowledge.models import DataChangeEvent, DataSource, SourceReference
from planning.loan_serializers import validated_loan_terms
from planning.models import InvestmentProduct, StagedProductUpdate


def loan_definitions():
    path = Path(settings.BASE_DIR) / "content/catalog/loans.yaml"
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    return [{**item, "checked_on": data["checked_on"]} for item in data["products"]]


def loan_source(item):
    source, _ = DataSource.objects.get_or_create(
        slug=f"loan-{item['slug']}",
        defaults={
            "name": f"{item['provider']}: {item['name']}",
            "source_type": DataSource.SourceType.PROVIDER,
            "authority_level": DataSource.AuthorityLevel.PROVIDER_SELF_REPORTED,
            "homepage_url": item["website"],
            "data_url": item["source_url"],
            "update_frequency": (
                DataSource.UpdateFrequency.WEEKLY if item["automated_refresh"] else DataSource.UpdateFrequency.MANUAL
            ),
            "parser_strategy": DataSource.ParserStrategy.HTML_TABLE,
            "is_active": False,
            "robots_notes": "Use SafeHttpClient; do not bypass source access restrictions.",
            "license_notes": (
                "Provider facts with attribution. Raw pages retained privately for review; no page republication."
            ),
        },
    )
    return source


def loan_freshness(checked_on):
    if not checked_on:
        return InvestmentProduct.FreshnessStatus.UNKNOWN
    age = (timezone.localdate() - datetime.fromisoformat(str(checked_on)).date()).days
    return "fresh" if 0 <= age <= 7 else "acceptable" if 7 < age <= 30 else "stale"


def checked_datetime(terms):
    return timezone.make_aware(datetime.combine(datetime.fromisoformat(terms["checked_on"]).date(), time.min))


@transaction.atomic
def seed_loan_catalog(*, enable_refresh=False, dry_run=False):
    items = loan_definitions()
    validated = [
        validated_loan_terms({**item["terms"], "source_url": item["source_url"], "checked_on": item["checked_on"]})
        for item in items
    ]
    summary = {"created": 0, "unchanged": 0, "sources_enabled": 0}
    for item, terms in zip(items, validated, strict=True):
        exists = InvestmentProduct.objects.filter(slug=item["slug"]).exists()
        summary["unchanged" if exists else "created"] += 1
        if dry_run:
            continue
        source = loan_source(item)
        if enable_refresh and item["automated_refresh"] and not source.is_active:
            source.is_active = True
            source.save(update_fields=["is_active", "updated_at"])
            summary["sources_enabled"] += 1
        if exists:
            continue
        category, _ = ProductCategory.objects.get_or_create(
            slug="loans-credit",
            defaults={
                "name": "Loans and credit",
                "description": "Source-linked borrowing terms for education, not loan offers.",
            },
        )
        # Match exact known names/slugs only; do not merge unrelated bank subsidiaries.
        provider = Provider.objects.filter(slug=item["provider_slug"]).first()
        if provider is None:
            provider, _ = Provider.objects.get_or_create(
                name=item["provider"],
                defaults={
                    "slug": item["provider_slug"],
                    "provider_type": "bank",
                    "website": item["website"],
                    "source_confidence": "provider_reported",
                    "verification_status": "provider_claimed",
                    "published_status": "published",
                },
            )
        ref, _ = SourceReference.objects.get_or_create(
            source=source,
            title=item["name"],
            url=item["source_url"],
            defaults={
                "retrieved_at": checked_datetime(terms),
                "citation_label": item["provider"],
                "notes": (
                    "Provider-page facts reviewed for seed. Not an independent licence check or personalised quote."
                ),
            },
        )
        product = InvestmentProduct.objects.create(
            name=item["name"],
            slug=item["slug"],
            category=category,
            provider=provider,
            product_type=InvestmentProduct.ProductType.LOAN,
            currency="KES",
            regulator_category="Bank lending; independently verify lender status with CBK",
            public_url=item["source_url"],
            published_status="published",
            source_confidence="provider_reported",
            minimum_amount=terms["minimum_amount"],
            minimum_amount_notes="Minimum borrowing amount, not an investment deposit. Approval is not guaranteed.",
            loan_terms=terms,
            last_verified_at=checked_datetime(terms),
            freshness_status=loan_freshness(terms["checked_on"]),
            documents_needed=item["documents"],
            questions_to_ask=[
                "What are the APR, all charges, net cash received and total repayment for my quote?",
                "What happens on late payment, early settlement or loss of income?",
            ],
            not_ideal_for=["Borrowing to speculate or to cover unaffordable recurring repayments."],
            internal_notes="seed:kenya-loans; provider-page facts, not approval or advice",
        )
        product.source_references.add(ref)
        DataChangeEvent.objects.create(
            object_type="LoanTerms",
            object_id=str(product.pk),
            change_type="created",
            source=source,
            requires_review=False,
            new_value={"seed": True, "terms": terms},
        )
    return summary


@transaction.atomic
def publish_loan_update(update):
    from knowledge.models import SourceRecord

    update = StagedProductUpdate.objects.select_for_update().get(pk=update.pk)
    if update.review_status != StagedProductUpdate.ReviewStatus.APPROVED or not update.product_id:
        return False
    product = InvestmentProduct.objects.select_for_update().get(pk=update.product_id)
    payload = update.normalized_payload
    if product.product_type != InvestmentProduct.ProductType.LOAN:
        return False
    if update.source.slug != f"loan-{product.slug}":
        return False
    if DataChangeEvent.objects.filter(object_type="LoanTerms", new_value__staged_update_id=update.pk).exists():
        return False
    record = SourceRecord.objects.filter(source=update.source, source_record_key=product.slug).first()
    if not record or record.content_hash != payload.get("evidence_hash"):
        return False  # A later fetch superseded this review.
    terms = validated_loan_terms(payload["loan_terms"])
    if terms["source_url"] != product.public_url or terms["checked_on"] < product.loan_terms.get("checked_on", ""):
        return False
    previous = product.loan_terms
    product.loan_terms = terms
    product.minimum_amount = terms["minimum_amount"]
    product.last_verified_at = checked_datetime(terms)
    product.freshness_status = loan_freshness(terms["checked_on"])
    product.save(update_fields=["loan_terms", "minimum_amount", "last_verified_at", "freshness_status", "updated_at"])
    ref, _ = SourceReference.objects.get_or_create(
        source=update.source,
        title=f"{product.name}: {terms['checked_on']}",
        url=terms["source_url"],
        defaults={
            "retrieved_at": checked_datetime(terms),
            "citation_label": update.provider_name,
            "notes": "Reviewed loan terms; source freshness does not imply cost completeness.",
        },
    )
    product.source_references.add(ref)
    DataChangeEvent.objects.create(
        object_type="LoanTerms",
        object_id=str(product.pk),
        change_type="published",
        source=update.source,
        ingestion_run=update.ingestion_run,
        requires_review=False,
        old_value=previous,
        new_value={"staged_update_id": update.pk, "terms": terms},
    )
    record.review_status = SourceRecord.ReviewStatus.APPROVED
    record.save(update_fields=["review_status"])
    return True
