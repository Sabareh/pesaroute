import json
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from planning.loan_catalog import publish_loan_update
from planning.loan_serializers import validated_loan_terms
from planning.models import StagedProductUpdate
from planning.product_pipeline_services import approve_staged_product_update, reject_staged_product_update


class Command(BaseCommand):
    help = "Inspect a loan update; approve/publish or reject it with an attributed staff review."

    def add_arguments(self, parser):
        parser.add_argument("id", type=int)
        decision = parser.add_mutually_exclusive_group()
        decision.add_argument("--approve", action="store_true")
        decision.add_argument("--reject", action="store_true")
        parser.add_argument("--reviewer", help="Existing active staff username")
        parser.add_argument("--reason", default="")
        parser.add_argument("--terms-file", help="Reviewed JSON terms, including narrative corrections, for approval")

    @transaction.atomic
    def handle(self, *args, **options):
        update = (
            StagedProductUpdate.objects.select_for_update()
            .filter(pk=options["id"], product__product_type="loan")
            .first()
        )
        if not update:
            raise CommandError("Loan update not found.")
        if not options["approve"] and not options["reject"]:
            self.stdout.write(json.dumps(update.normalized_payload, indent=2))
            return
        reviewer = get_user_model().objects.filter(username=options["reviewer"], is_active=True, is_staff=True).first()
        if not reviewer or not options["reason"].strip():
            raise CommandError("An active staff reviewer and a review reason are required.")
        if update.review_status != "needs_review":
            raise CommandError("This update is no longer awaiting review.")
        if options["reject"]:
            reject_staged_product_update(update, user=reviewer, reason=options["reason"])
            self.stdout.write("Rejected; published terms unchanged.")
            return
        if options["terms_file"]:
            terms = validated_loan_terms(json.loads(Path(options["terms_file"]).read_text(encoding="utf-8")))
            original = update.normalized_payload["loan_terms"]
            if any(terms[key] != original[key] for key in ("source_url", "checked_on")):
                raise CommandError("Keep the captured source URL and check date unchanged.")
            update.normalized_payload = {**update.normalized_payload, "loan_terms": terms}
            update.save(update_fields=["normalized_payload"])
        approve_staged_product_update(update, user=reviewer, reason=options["reason"])
        if not publish_loan_update(update):
            raise CommandError(
                "Cannot publish: this update is superseded, already published, or has mismatched evidence."
            )
        self.stdout.write("Published reviewed loan terms.")
