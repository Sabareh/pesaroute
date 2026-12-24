from copy import deepcopy
from datetime import timedelta
from decimal import Decimal
from unittest.mock import Mock

import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.utils import timezone
from rest_framework.test import APIClient

from knowledge.models import DataChangeEvent, DataIngestionRun, DataSource, RawDataSnapshot
from land.market_pipeline import (
    definitions,
    evidence_status,
    parse_source,
    refresh_source,
    review_observation,
    seed_land_sources,
)
from land.models import LandCountyMarket, LandListing, LandPriceObservation
from pipelines.http import HttpFetchResult


@pytest.fixture
def feed(db, settings, tmp_path):
    config = definitions()
    seed_land_sources(enable_refresh=True)
    settings.BASE_DIR = tmp_path
    return config


def page(item, price="3,995,000"):
    return f"""<h1>{item['title_marker']}</h1><nav>Ksh 100</nav>
    <h2>Investment</h2><p>1/8 Acre plots</p>
    <p>Cash price (Within 30 Days) - Ksh {price}</p>
    <p>Deposit Ksh 1,000,000; 12 months Ksh 4,695,000</p>
    <script>Cash price (Within 30 Days) - Ksh 8,000,000</script>
    <h2>Financing By</h2>""".encode()


def client(item, body):
    return Mock(get=Mock(return_value=HttpFetchResult(body, "text/html", item["url"], {})))


def refresh(config, price="3,995,000", **kwargs):
    item = config["sources"][0]
    return refresh_source(item, config, http_client=client(item, page(item, price)), **kwargs)


def test_seed_is_idempotent_and_does_not_generate_prices(db):
    assert seed_land_sources() == {"sources": 5, "offers": 9}
    assert seed_land_sources() == {"sources": 5, "offers": 9}
    assert LandCountyMarket.objects.count() == 47
    assert not LandCountyMarket.objects.exclude(avg_price_per_acre=None).exists()
    assert DataSource.objects.count() == 5
    assert not DataSource.objects.filter(is_active=True).exists()
    assert not LandListing.objects.exists()


def test_parser_ignores_deposit_instalments_and_scripts():
    item = definitions()["sources"][0]
    rows = parse_source(page(item), item)
    assert rows[0][1]["price_kes"] == "3995000.00"
    assert rows[0][1]["plot_size_acres"] == "0.12500"


@pytest.mark.parametrize("price", ["0", "-10", "NaN", "Infinity", ""])
def test_invalid_price_is_not_published(feed, price):
    assert refresh(feed, price, publish=True)["status"] == "failed"
    assert not LandListing.objects.filter(is_active=True).exists()


@pytest.mark.parametrize(
    "replace",
    [
        (b"1/8 Acre plots", b"1/4 Acre plots"),
        (b"Investment", b"New investment terms"),
        (b"Financing By", b"Other financing"),
        (b"Cash price (Within 30 Days)", b"Estimated instalment"),
        (b"<p>Deposit", b"<p>Cash price (Within 30 Days) - Ksh 200000</p><p>Deposit"),
    ],
)
def test_layout_and_ambiguous_prices_fail_closed(replace):
    item = definitions()["sources"][0]
    with pytest.raises(ValueError):
        parse_source(page(item).replace(*replace), item)


def test_all_configured_offer_layouts():
    config = definitions()
    furaha, oasis, malindi, kithimani = config["sources"][1:]
    body = (
        f"{furaha['title_marker']} Investment ⅛ Acre Plots Cash Price: Ksh 545,000 Deposit: Ksh 100,000 "
        "1 Acre Plots Cash Price: Ksh 2.995M Deposit: Ksh 599,000 "
        "Flash Sale! 1 Acre for just KES 1.999M (was KES 2.995M) Financing By"
    ).encode()
    assert [r[1]["price_kes"] for r in parse_source(body, furaha)] == ["545000.00", "2995000.00"]
    body = (
        oasis["title_marker"]
        + " "
        + " ".join(
            f"{offer['start']} Cash 30 days - KSh {price} Deposit KSh 100000"
            for offer, price in zip(oasis["offers"], [449000, 875000, 1655000, 3185000], strict=True)
        )
        + " Financing By"
    ).encode()
    assert [r[1]["price_kes"] for r in parse_source(body, oasis)] == [
        "449000.00",
        "875000.00",
        "1655000.00",
        "3185000.00",
    ]
    offer = "Investment Offer ⅛ Acre Plots Cash Price: Ksh 179,000 Deposit: Ksh 20,000 Financing By"
    body = f"{malindi['title_marker']} {offer}"
    assert parse_source(body.encode(), malindi)[0][1]["price_kes"] == "179000.00"
    with pytest.raises(ValueError):
        parse_source(body.replace("179,000", "1.79M").encode(), malindi)
    offer = "Size 1/8 Acre Plots Cash within 30 Days – Ksh 1,500,000 Deposit: Ksh 500,000 Financing By"
    body = f"{kithimani['title_marker']} {offer}"
    assert parse_source(body.encode(), kithimani)[0][1]["price_kes"] == "1500000.00"


def test_dry_run_and_inactive_sources_write_nothing(db):
    config = definitions()
    assert refresh(config, dry_run=True)["status"] == "preview"
    assert DataSource.objects.count() == DataIngestionRun.objects.count() == RawDataSnapshot.objects.count() == 0
    seed_land_sources()
    item = config["sources"][0]
    http = Mock()
    assert refresh_source(item, config, http_client=http)["status"] == "inactive"
    http.get.assert_not_called()


def test_publish_is_idempotent_and_tracks_change(feed):
    assert refresh(feed, publish=True)["published"] == 1
    listing = LandListing.objects.get()
    first_observed = listing.observed_at
    assert not listing.is_example and not listing.is_sponsored and listing.is_active
    assert listing.plot_size_acres == Decimal("0.125")
    assert refresh(feed, publish=True)["unchanged"] == 1
    listing.refresh_from_db()
    assert listing.observed_at > first_observed
    assert LandPriceObservation.objects.count() == 1
    assert refresh(feed, "4,000,000", publish=True)["published"] == 1
    listing.refresh_from_db()
    assert listing.price_kes == Decimal("4000000")
    assert LandPriceObservation.objects.count() == DataChangeEvent.objects.count() == 2


def test_large_change_held_for_explicit_staff_review(feed):
    refresh(feed, publish=True)
    listing = LandListing.objects.get()
    observed = listing.observed_at
    assert refresh(feed, "8,000,000", publish=True)["status"] == "needs_review"
    assert refresh(feed, "8,000,000", publish=True)["status"] == "needs_review"
    listing.refresh_from_db()
    assert listing.price_kes == Decimal("3995000") and listing.observed_at == observed
    pending = LandPriceObservation.objects.filter(status="needs_review").get()
    user = get_user_model().objects.create_user(username="reviewer", is_staff=True)
    review_observation(pending.pk, reviewer=user, reason="Reviewed captured source terms", approve=True)
    listing.refresh_from_db()
    assert listing.price_kes == Decimal("8000000") and listing.data_status == "current"
    pending.refresh_from_db()
    assert pending.reviewed_by == user and pending.status == "published"


def test_changed_plot_terms_require_review(feed):
    refresh(feed, publish=True)
    changed = deepcopy(feed)
    changed["sources"][0]["offers"][0]["price_basis"] = "Instalment price"
    assert refresh(changed, publish=True)["status"] == "needs_review"
    assert LandListing.objects.get().price_basis == "Cash within 30 days; per plot"


def test_failed_fetch_retains_price_and_success_timestamp(feed):
    refresh(feed, publish=True)
    listing = LandListing.objects.get()
    observed = listing.observed_at
    item = feed["sources"][0]
    result = refresh_source(item, feed, publish=True, http_client=Mock(get=Mock(side_effect=TimeoutError("offline"))))
    assert result["status"] == "failed"
    listing.refresh_from_db()
    assert listing.price_kes == Decimal("3995000") and listing.observed_at == observed
    assert listing.last_checked_at > observed and evidence_status(listing) == "unavailable"
    assert refresh(feed, publish=True)["status"] == "succeeded"
    listing.refresh_from_db()
    assert evidence_status(listing) == "current"
    listing.observed_at = timezone.now() - timedelta(days=4)
    assert evidence_status(listing) == "stale"


def test_redirect_is_rejected(feed):
    item = feed["sources"][0]
    http = Mock(get=Mock(return_value=HttpFetchResult(page(item), "text/html", "https://www.optiven.co.ke/", {})))
    assert refresh_source(item, feed, http_client=http)["status"] == "failed"
    assert not LandListing.objects.exists()


def test_review_permissions_rejection_and_superseded_evidence(feed):
    refresh(feed)
    pending = LandPriceObservation.objects.get()
    user = get_user_model().objects.create_user(username="reviewer")
    with pytest.raises(ValueError, match="staff"):
        review_observation(pending.pk, reviewer=user, reason="Checked", approve=True)
    user.is_staff = True
    user.save()
    refresh(feed, "4,100,000")
    with pytest.raises(ValueError, match="checked again"):
        review_observation(pending.pk, reviewer=user, reason="Checked", approve=True)
    latest = LandPriceObservation.objects.latest("id")
    review_observation(latest.pk, reviewer=user, reason="Terms ambiguous", approve=False)
    assert refresh(feed, "4,100,000", publish=True)["status"] == "needs_review"
    assert not LandListing.objects.filter(is_active=True).exists()


def test_api_never_mixes_generated_metrics_or_listings_with_evidence(feed):
    refresh(feed, publish=True)
    county = LandCountyMarket.objects.get(name="Kiambu")
    county.avg_price_per_acre = 18
    county.appreciation_pct = 12
    county.rental_yield_pct = 6
    county.save()
    LandListing.objects.create(county=county, name="Legacy example", kind="Land", place="Juja", price_kes=100)
    response = APIClient().get("/api/land/county-market/")
    assert response.status_code == 200
    row = next(row for row in response.data if row["name"] == "Kiambu")
    assert row["avg_price_per_acre"] is row["appreciation_pct"] is row["rental_yield_pct"] is None
    assert row["subcounties"] == [] and row["tier"] == "Not assessed"
    assert len(row["listings"]) == 1 and row["data_basis"] == "asking_prices"
    assert row["listings"][0]["evidence_status"] == "current"
    assert row["asking_price_summary"]["providers"] == 1
    empty = next(row for row in response.data if row["name"] == "Nairobi")
    assert empty["data_basis"] == "unavailable"


def test_legacy_seed_preserves_live_listings(feed):
    refresh(feed, publish=True)
    listing = LandListing.objects.get()
    call_command("seed_land_county_market")
    listing.refresh_from_db()
    assert listing.price_kes == Decimal("3995000") and not listing.is_example


def test_daily_schedule(settings):
    job = settings.CELERY_BEAT_SCHEDULE["refresh-land-asking-prices"]
    assert job["task"] == "pipelines.tasks.refresh_land_market"
    assert job["schedule"].hour == {5} and job["schedule"].minute == {15}
