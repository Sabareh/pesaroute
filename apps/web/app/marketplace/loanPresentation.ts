import type { LoanTerms } from "../lib/api";

export function loanMoney(value: string | null | undefined) {
  return value != null && Number.isFinite(Number(value))
    ? `KES ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(Number(value))}`
    : "Not published - verify";
}

export function loanRate(terms?: LoanTerms | null) {
  if (terms?.advertised_rate == null) return "Not published - request a quote";
  const period = terms.rate_period === "not_disclosed" ? "period not specified" : terms.rate_period.replace(/_/g, " ");
  return `${Number(terms.advertised_rate)}% | ${period}; not APR`;
}

export function loanFacts(terms: LoanTerms) {
  return [
    { key: "loan_min", label: "Minimum borrowing", value: loanMoney(terms.minimum_amount) },
    { key: "loan_max", label: "Maximum borrowing", value: loanMoney(terms.maximum_amount) },
    { key: "loan_term", label: "Maximum term", value: `${terms.maximum_term_months} ${terms.maximum_term_months === 1 ? "month" : "months"}` },
    { key: "loan_rate", label: "Advertised charge", value: loanRate(terms) },
    { key: "loan_apr", label: "APR and total repayment", value: "Not published - obtain a dated, itemised quote" },
    { key: "loan_basis", label: "Pricing basis", value: terms.rate_notes },
    { key: "loan_fees", label: "Fees, insurance and taxes", value: terms.fees_notes },
    { key: "loan_eligibility", label: "Eligibility", value: terms.eligibility },
    { key: "loan_security", label: "Security and obligations", value: terms.security },
    { key: "loan_repayment", label: "Repayment", value: terms.repayment_notes },
    { key: "loan_early", label: "Early settlement", value: terms.early_repayment },
    { key: "loan_late", label: "Late payment", value: terms.late_payment },
    { key: "loan_gaps", label: "Still to verify", value: terms.missing_fields.join("; ") },
    { key: "loan_date", label: "Terms reviewed", value: terms.checked_on }
  ];
}
