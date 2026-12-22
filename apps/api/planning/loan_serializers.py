from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers


class LoanTermsSerializer(serializers.Serializer):
    minimum_amount = serializers.DecimalField(max_digits=14, decimal_places=2, min_value=Decimal("1"), allow_null=True)
    maximum_amount = serializers.DecimalField(max_digits=14, decimal_places=2, min_value=Decimal("1"), allow_null=True)
    maximum_term_months = serializers.IntegerField(min_value=1, max_value=600)
    advertised_rate = serializers.DecimalField(
        max_digits=7, decimal_places=3, min_value=Decimal("0"), max_value=Decimal("100"), allow_null=True
    )
    rate_period = serializers.ChoiceField(choices=["annual", "monthly", "per_loan", "not_disclosed"])
    rate_basis = serializers.ChoiceField(choices=["reducing_balance", "flat", "not_disclosed"])
    rate_notes = serializers.CharField(max_length=1200)
    fees_notes = serializers.CharField(max_length=1200)
    eligibility = serializers.CharField(max_length=1200)
    security = serializers.CharField(max_length=1200)
    repayment_notes = serializers.CharField(max_length=1200)
    early_repayment = serializers.CharField(max_length=1200)
    late_payment = serializers.CharField(max_length=1200)
    missing_fields = serializers.ListField(child=serializers.CharField(max_length=160), allow_empty=False)
    source_url = serializers.URLField(max_length=500)
    checked_on = serializers.DateField()

    def validate(self, attrs):
        lower, upper = attrs["minimum_amount"], attrs["maximum_amount"]
        if lower is not None and upper is not None and lower > upper:
            raise serializers.ValidationError("Minimum borrowing amount cannot exceed maximum.")
        if attrs["checked_on"] > timezone.localdate():
            raise serializers.ValidationError("Source check date cannot be in the future.")
        if not attrs["source_url"].startswith("https://"):
            raise serializers.ValidationError("Loan evidence must use an HTTPS source.")
        return attrs


def validated_loan_terms(payload):
    serializer = LoanTermsSerializer(data=payload)
    serializer.is_valid(raise_exception=True)
    return dict(serializer.data)
