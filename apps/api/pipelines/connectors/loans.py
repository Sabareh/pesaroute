"""Fetch public lender pages, extract bounded facts, and stage changes for review."""

import json
import re
from decimal import Decimal
from html.parser import HTMLParser

from django.db import transaction
from django.utils import timezone

from knowledge.models import DataIngestionRun, DataQualityIssue, SourceRecord
from knowledge.services import create_quality_issue, upsert_source_record
from pipelines.hashing import content_hash
from pipelines.http import SafeHttpClient
from pipelines.storage import store_raw_snapshot
from planning.loan_catalog import loan_definitions, loan_source
from planning.loan_serializers import validated_loan_terms
from planning.models import InvestmentProduct, StagedProductUpdate


class PageText(HTMLParser):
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


def parse_loan_page(content, item, checked_on):
    parser = PageText()
    parser.feed(content.decode("utf-8"))
    text = " ".join(" ".join(parser.parts).split())
    start = text.find(item["start_marker"])
    end = text.find(item["end_marker"], start + len(item["start_marker"]))
    if start < 0 or end <= start:
        raise ValueError("Loan product section changed or is missing; manual source review required.")
    evidence = text[start:end]
    if len(evidence) > 30000 or len(evidence) < 100:
        raise ValueError("Unexpected product section size; source review required.")
    if item.get("required_marker") and item["required_marker"] not in evidence:
        raise ValueError("Repayment term wording changed; source review required.")
    terms = {**item["terms"], "source_url": item["source_url"], "checked_on": checked_on}
    for field, pattern in item["patterns"].items():
        matches = {match.replace(",", "") for match in re.findall(pattern, evidence, re.I)}
        if len(matches) != 1:
            raise ValueError(f"Missing or conflicting {field}; no terms were published.")
        value = Decimal(matches.pop())
        if field == "maximum_amount":
            value *= item.get("maximum_multiplier", 1)
        terms[field] = int(value) if field == "maximum_term_months" else str(value)
    return validated_loan_terms(terms), evidence


@transaction.atomic
def stage_loan_terms(*, source, run, product, terms, evidence, snapshot):
    type(source).objects.select_for_update().get(pk=source.pk)
    digest = content_hash(evidence)
    previous = SourceRecord.objects.filter(source=source, source_record_key=product.slug).first()
    if previous is not None and previous.content_hash == digest:
        run.records_unchanged = 1
        pending = product.staged_updates.filter(
            source=source, review_status="needs_review", normalized_payload__evidence_hash=digest
        ).exists()
        run.status = "needs_review" if pending else "succeeded"
        return
    payload = {
        "product_type": "loan",
        "loan_terms": terms,
        "evidence_hash": digest,
        "source_text": evidence,
        "raw_snapshot_id": snapshot.pk,
    }
    upsert_source_record(
        source=source,
        source_record_key=product.slug,
        source_record_type=SourceRecord.RecordType.PRODUCT,
        raw_payload={"raw_snapshot_id": snapshot.pk},
        normalized_payload=payload,
        content_hash=digest,
        review_status="needs_review",
    )
    StagedProductUpdate.objects.create(
        source=source,
        ingestion_run=run,
        product=product,
        provider_name=product.provider.name,
        product_name=product.name,
        normalized_payload=payload,
        proposed_changes={"before": product.loan_terms, "after": terms},
        parser_confidence="medium",
        reason="Review source text and all terms before publication; no automatic approval.",
    )
    run.records_created = 1
    run.status = "needs_review"


@transaction.atomic
def import_loan_terms(slug, terms):
    item = next((item for item in loan_definitions() if item["slug"] == slug), None)
    if item is None:
        raise ValueError("Unknown loan product slug.")
    terms = validated_loan_terms(terms)
    if terms["source_url"] != item["source_url"]:
        raise ValueError("Manual terms must reference this product's reviewed provider URL.")
    product = InvestmentProduct.objects.get(slug=slug, product_type="loan")
    if terms["checked_on"] < product.loan_terms.get("checked_on", ""):
        raise ValueError("Manual terms cannot predate the published review.")
    source = loan_source(item)
    run = DataIngestionRun.objects.create(source=source, run_type="manual", status="running", started_at=timezone.now())
    evidence = json.dumps(terms, sort_keys=True)
    snapshot = store_raw_snapshot(
        source=source,
        ingestion_run=run,
        content=evidence.encode(),
        content_type="application/json",
        fetched_url=terms["source_url"],
        metadata={"manual_import": True, "source_checked_on": terms["checked_on"], "live_fetch": False},
    )
    stage_loan_terms(source=source, run=run, product=product, terms=terms, evidence=evidence, snapshot=snapshot)
    run.records_seen = 1
    run.finished_at = timezone.now()
    run.raw_snapshot_location = snapshot.storage_path
    run.save()
    return {"run_id": run.pk, "status": run.status, "staged": run.records_created, "unchanged": run.records_unchanged}


def refresh_loan(item, *, dry_run=False, scheduled=False, http_client=None):
    if dry_run:
        try:
            result = (http_client or SafeHttpClient()).get(item["source_url"])
            terms, _ = parse_loan_page(result.content, item, timezone.localdate().isoformat())
            return {"slug": item["slug"], "status": "preview", "terms": terms}
        except Exception as exc:
            return {"slug": item["slug"], "status": "failed", "error": str(exc)}
    source = loan_source(item)
    if not source.is_active:
        return {"slug": item["slug"], "status": "inactive"}
    run = DataIngestionRun.objects.create(
        source=source, run_type="scheduled" if scheduled else "manual", status="running", started_at=timezone.now()
    )
    try:
        source.last_checked_at = timezone.now()
        source.save(update_fields=["last_checked_at", "updated_at"])
        # Fixed, reviewed provider URL; database edits cannot redirect this job to a private service.
        result = (http_client or SafeHttpClient()).get(item["source_url"])
        if result.final_url.rstrip("/") != item["source_url"].rstrip("/"):
            raise ValueError("Provider URL redirected; review the source definition before continuing.")
        if "html" not in result.content_type:
            raise ValueError("Expected an HTML product page.")
        snapshot = store_raw_snapshot(
            source=source,
            ingestion_run=run,
            content=result.content,
            content_type=result.content_type,
            fetched_url=result.final_url,
        )
        run.raw_snapshot_location = snapshot.storage_path
        current = InvestmentProduct.objects.get(slug=item["slug"], product_type="loan")
        terms, evidence = parse_loan_page(
            result.content, {**item, "terms": current.loan_terms}, timezone.localdate().isoformat()
        )
        stage_loan_terms(source=source, run=run, product=current, terms=terms, evidence=evidence, snapshot=snapshot)
        run.records_seen = 1
        source.last_success_at = timezone.now()
        source.save(update_fields=["last_success_at", "updated_at"])
    except Exception as exc:
        run.status = "failed"
        run.records_failed = 1
        run.error_summary = str(exc)[:1000]
        source.last_failure_at = timezone.now()
        source.save(update_fields=["last_failure_at", "updated_at"])
        create_quality_issue(
            ingestion_run=run,
            message=run.error_summary,
            severity=DataQualityIssue.Severity.ERROR,
            issue_type=DataQualityIssue.IssueType.INVALID_FORMAT,
        )
    run.finished_at = timezone.now()
    run.save()
    return {
        "slug": item["slug"],
        "status": run.status,
        "run_id": run.pk,
        "staged": run.records_created,
        "unchanged": run.records_unchanged,
        "error": run.error_summary,
    }


def refresh_loans(*, slug=None, dry_run=False, scheduled=False):
    items = [item for item in loan_definitions() if slug is None or item["slug"] == slug]
    if not items:
        raise ValueError("Unknown loan product slug.")
    return [refresh_loan(item, dry_run=dry_run, scheduled=scheduled) for item in items]
