from django.core.management.base import BaseCommand

from land.market_pipeline import seed_land_sources


class Command(BaseCommand):
    help = "Create county geography and allowlisted land price sources; never generate prices."

    def add_arguments(self, parser):
        parser.add_argument("--enable-refresh", action="store_true")

    def handle(self, *args, **options):
        self.stdout.write(str(seed_land_sources(enable_refresh=options["enable_refresh"])))
