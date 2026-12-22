from django.core.management.base import BaseCommand

from planning.loan_catalog import seed_loan_catalog


class Command(BaseCommand):
    help = "Seed reviewed provider-page loan facts without overwriting existing products."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true")
        parser.add_argument(
            "--enable-refresh",
            action="store_true",
            help="Enable these public sources for weekly fetch-and-review jobs.",
        )

    def handle(self, *args, **options):
        self.stdout.write(str(seed_loan_catalog(dry_run=options["dry_run"], enable_refresh=options["enable_refresh"])))
