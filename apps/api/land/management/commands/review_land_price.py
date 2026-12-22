import json

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from land.market_pipeline import review_observation
from land.models import LandPriceObservation


class Command(BaseCommand):
    help = "Inspect, approve or reject a held land asking-price observation."

    def add_arguments(self, parser):
        parser.add_argument("id", type=int)
        decision = parser.add_mutually_exclusive_group()
        decision.add_argument("--approve", action="store_true")
        decision.add_argument("--reject", action="store_true")
        parser.add_argument("--reviewer")
        parser.add_argument("--reason", default="")

    def handle(self, *args, **options):
        try:
            observation = LandPriceObservation.objects.get(pk=options["id"])
            if not options["approve"] and not options["reject"]:
                self.stdout.write(json.dumps(observation.payload, indent=2))
                return
            reviewer = get_user_model().objects.get(username=options["reviewer"], is_active=True, is_staff=True)
            review_observation(observation.pk, reviewer=reviewer, reason=options["reason"], approve=options["approve"])
        except (ValueError, LandPriceObservation.DoesNotExist, get_user_model().DoesNotExist) as exc:
            raise CommandError(str(exc)) from exc
        self.stdout.write("Review recorded.")
