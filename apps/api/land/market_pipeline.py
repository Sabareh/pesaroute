"""Small allowlisted daily price feed. Asking prices are not county valuations."""

import json
import re
from datetime import timedelta
from decimal import Decimal
from html.parser import HTMLParser
from pathlib import Path

import yaml
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from knowledge.models import DataChangeEvent, DataIngestionRun, DataSource
from knowledge.services import create_quality_issue
from land.models import LandCountyMarket, LandListing, LandPriceObservation
from pipelines.hashing import content_hash
from pipelines.http import SafeHttpClient
from pipelines.storage import store_raw_snapshot


class PricePayloadSerializer(serializers.Serializer):
    price_kes = serializers.DecimalField(max_digits=14, decimal_places=2, min_value=Decimal("1"))
    plot_size_acres = serializers.DecimalField(max_digits=12, decimal_places=5, min_value=Decimal("0.00001"))
    price_basis = serializers.CharField(max_length=120)
    source_url = serializers.URLField(max_length=500)


class SourceText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.hidden = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style", "noscript"}:
            self.hidden += 1

    def handle_endtag(self, tag):
        if tag in {"script", "style", "noscript"}:
            self.hidden = max(0, self.hidden - 1)

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)


def definitions():
    return yaml.safe_load((Path(settings.BASE_DIR) / "content/catalog/land_sources.yaml").read_text(encoding="utf-8"))


def source_for(item, provider):
    return DataSource.objects.get_or_create(
        slug=f"land-{item['key']}",
        defaults={
            "name": f"{provider['provider']}: {item['title_marker']}",
            "source_type": "provider",
            "authority_level": "provider_self_reported",
            "homepage_url": provider["homepage"],
            "data_url": item["url"],
            "update_frequency": "daily",
            "parser_strategy": "html_table",
            "is_active": False,
            "robots_notes": "Respect robots.txt and source access restrictions; fixed public URL only.",
            "license_notes": "Attributed price facts only; snapshots private. No images or marketing copy republished.",
        },
    )[0]


@transaction.atomic
def seed_land_sources(*, enable_refresh=False):
    from land.management.commands.seed_land_county_market import COUNTY_DATA, _slug

    for name, region, *_ in COUNTY_DATA:
        LandCountyMarket.objects.get_or_create(name=name, defaults={"code": _slug(name), "region": region})
    config = definitions()
    for item in config["sources"]:
        source = source_for(item, config)
        if enable_refresh and not source.is_active:
            source.is_active = True
            source.save(update_fields=["is_active", "updated_at"])
    return {"sources": len(config["sources"]), "offers": sum(len(s["offers"]) for s in config["sources"])}


def parse_source(content, item):
    if len(content) > 2_000_000:
        raise ValueError("Source exceeds the allowed page size.")
    parser = SourceText()
    parser.feed(content.decode("utf-8"))
    text = " ".join(" ".join(parser.parts).split())
    if item["title_marker"] not in text:
        raise ValueError("Expected project title is absent.")
    result = []
    for offer in item["offers"]:
        start = text.find(offer["start"])
        end = text.find(offer["end"], start + len(offer["start"]))
        if start < 0 or end <= start:
            raise ValueError(f"Pricing section changed: {offer['key']}")
        evidence = text[start:end]
        if len(evidence) > 6000 or offer["area_marker"] not in evidence:
            raise ValueError(f"Plot unit or pricing section changed: {offer['key']}")
        # Never choose the smallest number from a page: deposits and instalments are different facts.
        matches = re.findall(offer["pattern"], evidence, re.I)
        if len(matches) != 1:
            raise ValueError(f"Expected exactly one labelled asking price: {offer['key']}")
        price = Decimal(matches[0].replace(",", "")) * offer.get("multiplier", 1)
        serializer = PricePayloadSerializer(
            data={
                "price_kes": f"{price.normalize():f}",
                "plot_size_acres": offer["acres"],
                "price_basis": offer["price_basis"],
                "source_url": item["url"],
            }
        )
        serializer.is_valid(raise_exception=True)
        result.append((offer, dict(serializer.data), evidence))
    return result


def evidence_status(listing):
    if listing.data_status != "current":
        return listing.data_status
    if not listing.observed_at or timezone.now() - listing.observed_at > timedelta(days=3):
        return "stale"
    return "current"


def _publish(observation, listing):
    previous = {"price_kes": str(listing.price_kes), "observed_at": str(listing.observed_at)}
    values = observation.payload
    listing.price_kes = values["price_kes"]
    listing.plot_size_acres = values["plot_size_acres"]
    listing.price_basis = values["price_basis"]
    listing.listing_url = values["source_url"]
    listing.observed_at = observation.checked_at
    listing.is_active = True
    listing.data_status = "current"
    listing.save()
    observation.status = "published"
    observation.save()
    DataChangeEvent.objects.create(
        object_type="LandAskingPrice",
        object_id=str(listing.pk),
        change_type="published",
        source=observation.source,
        ingestion_run=observation.ingestion_run,
        requires_review=False,
        old_value=previous,
        new_value={"observation_id": observation.pk, **values},
    )


@transaction.atomic
def publish_rows(source, run, snapshot, item, provider, rows, *, publish):
    DataSource.objects.select_for_update().get(pk=source.pk)
    # A slower overlapping fetch must never replace newer evidence.
    if LandListing.objects.filter(source=source, last_checked_at__gt=run.started_at).exists():
        run.records_unchanged = len(rows)
        run.status = "succeeded"
        return
    for offer, values, evidence in rows:
        listing, _ = LandListing.objects.get_or_create(
            source_key=offer["key"],
            defaults={
                "county": LandCountyMarket.objects.get(name=item["county"]),
                "name": offer["name"],
                "kind": "Land",
                "place": item["place"],
                "price_kes": values["price_kes"],
                "source": source,
                "advertiser": provider,
                "is_sponsored": False,
                "is_active": False,
                "is_example": False,
            },
        )
        listing = LandListing.objects.select_for_update().get(pk=listing.pk)
        if listing.source_id != source.pk:
            raise ValueError("Listing source identity mismatch.")
        digest = content_hash(json.dumps({"values": values, "evidence": evidence}, sort_keys=True))
        observation = listing.price_observations.first()
        created = observation is None or observation.evidence_hash != digest
        if created:
            observation = LandPriceObservation.objects.create(
                listing=listing,
                evidence_hash=digest,
                source=source,
                ingestion_run=run,
                raw_snapshot=snapshot,
                payload=values,
                checked_at=run.started_at,
            )
        elif observation.status == "needs_review":
            observation.checked_at = run.started_at
            observation.raw_snapshot = snapshot
            observation.ingestion_run = run
            observation.save(update_fields=["checked_at", "raw_snapshot", "ingestion_run"])
        listing.last_checked_at = run.started_at
        if not created and observation.status == "published":
            listing.observed_at = run.started_at
            listing.data_status = "current"
            run.records_unchanged += 1
        else:
            change = abs(Decimal(values["price_kes"]) / listing.price_kes - 1) if listing.observed_at else Decimal("0")
            same_terms = not listing.observed_at or (
                listing.plot_size_acres == Decimal(values["plot_size_acres"])
                and listing.price_basis == values["price_basis"]
                and listing.listing_url == values["source_url"]
            )
            if created and publish and same_terms and change <= Decimal("0.25"):
                observation.review_reason = (
                    "Allowlisted source; labelled price and unchanged plot unit; change within 25%."
                )
                _publish(observation, listing)
                run.records_created += 1
            else:
                listing.data_status = "needs_review"
                run.status = "needs_review"
                run.records_updated += 1
        listing.save()


def refresh_source(item, config, *, publish=False, dry_run=False, scheduled=False, http_client=None):
    source = None if dry_run else source_for(item, config)
    if source and not source.is_active:
        return {"source": item["key"], "status": "inactive"}
    run = (
        None
        if dry_run
        else DataIngestionRun.objects.create(
            source=source,
            run_type="scheduled" if scheduled else "manual",
            status="running",
            started_at=timezone.now(),
        )
    )
    try:
        result = (http_client or SafeHttpClient()).get(item["url"])
        if result.final_url.rstrip("/") != item["url"].rstrip("/") or "html" not in result.content_type:
            raise ValueError("Source redirected or is not an HTML page; review required.")
        if run:
            snapshot = store_raw_snapshot(
                source=source,
                ingestion_run=run,
                content=result.content,
                content_type=result.content_type,
                fetched_url=result.final_url,
            )
            run.raw_snapshot_location = snapshot.storage_path
        rows = parse_source(result.content, item)
        if dry_run:
            return {"source": item["key"], "status": "preview", "prices": [v for _, v, _ in rows]}
        run.status = "succeeded"
        publish_rows(source, run, snapshot, item, config["provider"], rows, publish=publish)
        run.records_seen = len(rows)
        source.last_success_at = timezone.now()
    except Exception as exc:
        if dry_run:
            return {"source": item["key"], "status": "failed", "error": str(exc)[:1000]}
        run.status = "failed"
        run.records_failed = 1
        run.error_summary = str(exc)[:1000]
        source.last_failure_at = timezone.now()
        LandListing.objects.filter(source=source).exclude(last_checked_at__gt=run.started_at).update(
            data_status="unavailable",
            last_checked_at=run.started_at,
        )
        create_quality_issue(
            ingestion_run=run, message=run.error_summary, severity="error", issue_type="invalid_format"
        )
    source.last_checked_at = timezone.now()
    source.save(update_fields=["last_checked_at", "last_success_at", "last_failure_at", "updated_at"])
    run.finished_at = timezone.now()
    run.save()
    return {
        "source": item["key"],
        "status": run.status,
        "run_id": run.pk,
        "published": run.records_created,
        "unchanged": run.records_unchanged,
        "error": run.error_summary,
    }


def refresh_land_market(*, source_key=None, publish=False, dry_run=False, scheduled=False):
    config = definitions()
    items = [item for item in config["sources"] if source_key is None or item["key"] == source_key]
    if not items:
        raise ValueError("Unknown configured land source.")
    return [refresh_source(item, config, publish=publish, dry_run=dry_run, scheduled=scheduled) for item in items]


@transaction.atomic
def review_observation(pk, *, reviewer, reason, approve):
    if not reviewer.is_active or not reviewer.is_staff or not reason.strip():
        raise ValueError("An active staff reviewer and reason are required.")
    source_id = LandPriceObservation.objects.only("source_id").get(pk=pk).source_id
    DataSource.objects.select_for_update().get(pk=source_id)
    observation = LandPriceObservation.objects.select_for_update().get(pk=pk)
    listing = LandListing.objects.select_for_update().get(pk=observation.listing_id)
    if observation.status != "needs_review":
        raise ValueError("This observation is not awaiting review.")
    if listing.last_checked_at != observation.checked_at:
        raise ValueError("Source was checked again; review the latest captured evidence.")
    if listing.price_observations.first().pk != observation.pk or listing.data_status == "unavailable":
        raise ValueError("This evidence was superseded or the latest source check failed.")
    serializer = PricePayloadSerializer(data=observation.payload)
    serializer.is_valid(raise_exception=True)
    if observation.payload["source_url"] != observation.source.data_url or listing.source_id != observation.source_id:
        raise ValueError("Source identity mismatch.")
    observation.reviewed_by = reviewer
    observation.review_reason = reason
    if approve:
        _publish(observation, listing)
    else:
        observation.status = "rejected"
        observation.save()
        DataChangeEvent.objects.create(
            object_type="LandAskingPrice",
            object_id=str(listing.pk),
            change_type="rejected",
            source=observation.source,
            new_value={"observation_id": observation.pk, "reviewer_id": reviewer.pk, "reason": reason},
        )
