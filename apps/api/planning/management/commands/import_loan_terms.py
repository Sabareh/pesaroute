import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from rest_framework.exceptions import ValidationError

from pipelines.connectors.loans import import_loan_terms


class Command(BaseCommand):
    help = "Stage source-checked loan terms from JSON, without a network request or automatic publication."

    def add_arguments(self, parser):
        parser.add_argument("slug")
        parser.add_argument("--file", required=True)

    def handle(self, *args, **options):
        try:
            payload = json.loads(Path(options["file"]).read_text(encoding="utf-8"))
            self.stdout.write(str(import_loan_terms(options["slug"], payload)))
        except (OSError, ValueError, ValidationError) as exc:
            raise CommandError(str(exc)) from exc
