import json

from django.core.management.base import BaseCommand, CommandError

from land.market_pipeline import refresh_land_market


class Command(BaseCommand):
    help = "Check configured land asking-price sources, retaining evidence and history."

    def add_arguments(self, parser):
        parser.add_argument("--source", dest="source_key")
        parser.add_argument("--dry-run", action="store_true")
        parser.add_argument(
            "--publish", action="store_true", help="Publish validated changes up to 25 percent; review larger ones."
        )

    def handle(self, *args, **options):
        try:
            results = refresh_land_market(**{key: options[key] for key in ("source_key", "dry_run", "publish")})
        except ValueError as exc:
            raise CommandError(str(exc)) from exc
        self.stdout.write(json.dumps(results, indent=2))
        if any(result["status"] == "failed" for result in results):
            raise CommandError("One or more land sources failed. Published evidence was not replaced.")
