import assert from "node:assert/strict";
import test from "node:test";
import type { LoanTerms, MarketplaceProduct } from "../apps/web/app/lib/api";
import { comparisonFieldsForRows, comparisonSectionsForRows, missingComparisonEvidence } from "../apps/web/app/marketplace/comparisonModel";
import { loanRate } from "../apps/web/app/marketplace/loanPresentation";
import { getMarketplaceCategory } from "../apps/web/app/marketplace/marketplaceConfig";

const terms: LoanTerms = {
  minimum_amount: "1000", maximum_amount: null, maximum_term_months: 1,
  advertised_rate: "8.800", rate_basis: "not_disclosed", rate_period: "not_disclosed",
  rate_notes: "Rate basis not published", fees_notes: "Not published - verify",
  eligibility: "Subject to assessment", security: "Not published - verify", repayment_notes: "One month",
  early_repayment: "Not published - verify", late_payment: "Not published - verify",
  missing_fields: ["APR", "Total repayment"], source_url: "https://example.com/loan", checked_on: "2026-09-07"
};
const product = { product_type: "loan", loan_terms: terms } as MarketplaceProduct;

test("loan costs never become investment returns or an invented APR", () => {
  assert.match(loanRate(terms), /8\.8%.*period not specified; not APR/);
  assert.match(loanRate({ ...terms, advertised_rate: null }), /request a quote/);
  const fields = comparisonFieldsForRows([{ product }]);
  for (const key of ["net_rate", "net_outcome", "liquidity", "tax", "access", "minimum", "risk"]) {
    assert.equal(fields.some((field) => field.key === key), false);
  }
  for (const key of ["loan_apr", "loan_fees", "loan_security", "loan_late", "loan_date"]) {
    assert.ok(fields.some((field) => field.key === key));
  }
  assert.equal(comparisonSectionsForRows([{ product }]).find(({ key }) => key === "return")?.label, "Borrowing cost");
});

test("fresh evidence does not erase missing loan cost data", () => {
  assert.deepEqual(missingComparisonEvidence({ product }), ["APR", "Total repayment"]);
});

test("loans are discoverable in their category", () => {
  assert.deepEqual(getMarketplaceCategory("loans-credit")?.productTypes, ["loan"]);
  assert.equal(getMarketplaceCategory("loans-credit")?.evidenceOnly, false);
});
