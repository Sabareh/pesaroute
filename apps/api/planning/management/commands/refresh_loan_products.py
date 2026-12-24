import json

from django.core.management.base import BaseCommand, CommandError

from pipelines.connectors.loans import refresh_loans


class Command(BaseCommand):
    help = "Fetch public lender pages and stage changed terms. Never auto-publishes."

    def add_arguments(self, parser):
        parser.add_argument("--slug")
        parser.add_argument(
            "--dry-run", action="store_true", help="Fetch and validate with no database or snapshot writes."
        )

    def handle(self, *args, **options):
        try:
            results = refresh_loans(slug=options["slug"], dry_run=options["dry_run"])
        except ValueError as exc:
            raise CommandError(str(exc)) from exc
        self.stdout.write(json.dumps(results, indent=2))
        if any(result["status"] == "failed" for result in results):
            raise CommandError("Some loan sources failed. Existing published terms were preserved.")
