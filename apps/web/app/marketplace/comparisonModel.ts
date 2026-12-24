import type { MarketplaceProduct } from "../lib/api";
import { loanFacts } from "./loanPresentation";

export type MarketplaceEstimate = {
  initial_amount?: string;
  annual_yield?: number;
  yield_treatment?: string;
  management_fee?: number;
  withholding_tax_rate?: number;
  gross_estimate?: string;
  fee_estimate?: string;
  tax_estimate?: string;
  net_estimated_return?: string;
  net_estimated_total_value?: string;
  effective_annual_return?: string;
  warnings?: string[];
};

export type MarketplaceComparisonRow = {
  product: MarketplaceProduct;
  questions_to_ask?: string[];
  net_after_tax_estimate?: MarketplaceEstimate | null;
};

export type ComparisonSectionKey = "oversight" | "return" | "access" | "evidence";

export type MarketplaceComparisonField = {
  key: string;
  section: ComparisonSectionKey;
  label: string;
  why: string;
  get: (row: MarketplaceComparisonRow) => string;
  applies?: (rows: MarketplaceComparisonRow[]) => boolean;
};

export const COMPARISON_SECTIONS: Array<{
  key: ComparisonSectionKey;
  label: string;
  description: string;
}> = [
  {
    key: "oversight",
    label: "Product and oversight",
    description: "Confirm what the product is, who provides it, and which oversight framework applies."
  },
  {
    key: "return",
    label: "Return and cost",
    description: "Read the figure together with its basis, tax assumption, fees, and source date."
  },
  {
    key: "access",
    label: "Access and fit",
    description: "Check whether the minimum, timing, and downside fit the job this money must do."
  },
  {
    key: "evidence",
    label: "Evidence to verify",
    description: "Keep stale, provider-reported, and missing facts visible until a source resolves them."
  }
];

export function comparisonSectionsForRows(rows: MarketplaceComparisonRow[]) {
  if (!rows.length || rows.some(({ product }) => product.product_type !== "loan")) return COMPARISON_SECTIONS;
  return COMPARISON_SECTIONS.map((section) => {
    if (section.key === "return") return { ...section, label: "Borrowing cost", description: "Confirm the APR, all charges and total repayment in a dated lender quote." };
    if (section.key === "access") return { ...section, label: "Eligibility and obligations", description: "Compare borrowing limits, repayment terms, security and default consequences." };
    return section;
  });
}

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatRate(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "Not published - verify";
  const number = Number(value);
  if (!Number.isFinite(number)) return `${value}%`;
  return `${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 2 }).format(number)}%`;
}

export function formatComparisonMoney(value: string | number | null | undefined, currency = "KES") {
  if (value === null || value === undefined || value === "") return "Not published - verify";
  const number = Number(value);
  if (!Number.isFinite(number)) return `${currency} ${value}`;
  try {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency,
      maximumFractionDigits: 0
    }).format(number);
  } catch {
    return `${currency} ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(number)}`;
  }
}

function productRate(product: MarketplaceProduct) {
  return product.current_rate?.rate_value ?? product.annual_yield;
}

function productDate(product: MarketplaceProduct) {
  return product.current_rate?.snapshot_date ?? product.yield_snapshot_date;
}

function isMmf(product: MarketplaceProduct) {
  return product.product_type === "money_market_fund";
}

function isSacco(product: MarketplaceProduct) {
  return product.product_type === "sacco_deposit" || product.product_type === "sacco_share_capital";
}

function isFund(product: MarketplaceProduct) {
  return product.product_type.includes("fund");
}

function estimateLabel(row: MarketplaceComparisonRow) {
  const estimate = row.net_after_tax_estimate;
  if (!estimate?.effective_annual_return) return "Not calculated for this product";
  const warning = estimate.warnings?.length ? " | fee basis unresolved" : "";
  return `${formatRate(estimate.effective_annual_return)} effective${warning}`;
}

function estimateOutcome(row: MarketplaceComparisonRow) {
  const estimate = row.net_after_tax_estimate;
  if (!estimate?.net_estimated_total_value) return "Not calculated for this product";
  const currency = row.product.currency || "KES";
  const total = formatComparisonMoney(estimate.net_estimated_total_value, currency);
  const change = formatComparisonMoney(estimate.net_estimated_return, currency);
  return `${total} total | ${change} estimated change`;
}

function notableTerms(product: MarketplaceProduct) {
  const terms: string[] = [];
  if (product.mpesa_paybill_available) terms.push("M-Pesa paybill available");
  if (product.membership_eligibility) terms.push(product.membership_eligibility);
  if (product.minimum_shares) terms.push(`Minimum shares ${formatComparisonMoney(product.minimum_shares, product.currency)}`);
  if (product.loan_multiplier) terms.push(`Loan multiplier ${product.loan_multiplier}x`);
  return terms.length ? terms.join(" | ") : "Not published - verify";
}

export const MARKETPLACE_COMPARISON_FIELDS: MarketplaceComparisonField[] = [
  {
    key: "structure",
    section: "oversight",
    label: "Product structure",
    why: "Products with similar figures can create very different obligations and loss paths.",
    get: ({ product }) => product.category_name ?? humanize(product.product_type)
  },
  {
    key: "provider",
    section: "oversight",
    label: "Legal provider",
    why: "Verify the legal entity, not only the brand shown in an advert or app.",
    get: ({ product }) => product.provider_name ?? "Not published - verify"
  },
  {
    key: "currency",
    section: "oversight",
    label: "Currency",
    why: "Currency changes purchasing-power risk and determines whether the shared KES illustration applies.",
    get: ({ product }) => product.currency && product.currency !== "UNKNOWN"
      ? product.currency
      : "Not published - verify"
  },
  {
    key: "regulator",
    section: "oversight",
    label: "Regulatory category",
    why: "The relevant framework depends on the product structure and does not remove investment risk.",
    get: ({ product }) => product.regulator_category || "Not published - verify"
  },
  {
    key: "sasra",
    section: "oversight",
    label: "SASRA status",
    why: "For a SACCO, verify the current status and the legal entity covered by it.",
    get: ({ product }) => product.sasra_status || "Not published - verify",
    applies: (rows) => rows.some(({ product }) => isSacco(product))
  },
  {
    key: "rate",
    section: "return",
    label: "Published figure",
    why: "A rate is comparable only when its basis, period, and date are clear.",
    get: ({ product }) => productRate(product)
      ? `${formatRate(productRate(product))} | ${humanize(product.current_rate?.rate_type ?? "annual reference")}`
      : "Not published - verify"
  },
  {
    key: "basis",
    section: "return",
    label: "Figure basis",
    why: "Confirm whether the published figure is gross, net of management fee, or net after tax.",
    get: ({ product }) => product.yield_type && product.yield_type !== "unknown"
      ? humanize(product.yield_type)
      : "Not published - verify"
  },
  {
    key: "net_rate",
    section: "return",
    label: "Illustrative net annual return",
    why: "For supported MMFs, this applies the stated tax and fee assumptions to the shared amount.",
    get: estimateLabel,
    applies: (rows) => rows.some(({ product }) => isMmf(product))
  },
  {
    key: "net_outcome",
    section: "return",
    label: "Illustrative one-year outcome",
    why: "This is an educational estimate, not a forecast or promised payout.",
    get: estimateOutcome,
    applies: (rows) => rows.some(({ product }) => isMmf(product))
  },
  {
    key: "tax",
    section: "return",
    label: "Tax assumption",
    why: "Tax treatment can change and may depend on the product and your circumstances.",
    get: ({ product, net_after_tax_estimate: estimate }) => estimate?.withholding_tax_rate !== undefined
      ? `${formatRate(estimate.withholding_tax_rate)} of estimated growth | calculator assumption`
      : product.yield_type === "net_after_tax"
        ? "Published figure is labelled net after tax"
        : "Not published - verify",
    applies: (rows) => rows.some(({ product }) => isMmf(product) || product.yield_type === "net_after_tax")
  },
  {
    key: "fee",
    section: "return",
    label: "Management fee",
    why: "Confirm whether the published figure already includes this and every other material charge.",
    get: ({ product }) => product.management_fee_rate
      ? `${formatRate(product.management_fee_rate)} per year`
      : "Not published - verify",
    applies: (rows) => rows.some(({ product }) => isFund(product))
  },
  {
    key: "access",
    section: "access",
    label: "Withdrawal or maturity",
    why: "The return does not help if the money cannot return when you need it.",
    get: ({ product }) => product.withdrawal_timeline || "Not published - verify"
  },
  {
    key: "liquidity",
    section: "access",
    label: "Liquidity level",
    why: "Use this as a broad signal, then verify the actual process, cut-off time, and delay risk.",
    get: ({ product }) => product.liquidity_level && product.liquidity_level !== "unknown"
      ? humanize(product.liquidity_level)
      : "Not published - verify"
  },
  {
    key: "minimum",
    section: "access",
    label: "Minimum to start",
    why: "A minimum can change whether you can begin without putting essential money under pressure.",
    get: ({ product }) => formatComparisonMoney(product.minimum_amount, product.currency)
  },
  {
    key: "topup",
    section: "access",
    label: "Minimum top-up",
    why: "Regular contribution rules matter when you plan to build the balance over time.",
    get: ({ product }) => formatComparisonMoney(product.minimum_topup, product.currency),
    applies: (rows) => rows.some(({ product }) => isMmf(product) || product.minimum_topup !== null)
  },
  {
    key: "risk",
    section: "access",
    label: "Risk level",
    why: "Compare capital loss, delay, credit, currency, concentration, and obligation risk.",
    get: ({ product }) => product.risk_level && product.risk_level !== "unknown"
      ? humanize(product.risk_level)
      : "Not published - verify"
  },
  {
    key: "terms",
    section: "access",
    label: "Notable terms",
    why: "Features can make a product easier to use while adding rules you still need to inspect.",
    get: ({ product }) => notableTerms(product)
  },
  {
    key: "source",
    section: "evidence",
    label: "Evidence source",
    why: "Prefer recent official evidence and independently verify provider-reported claims.",
    get: ({ product }) => humanize(product.current_rate?.confidence ?? product.source_confidence ?? "unknown")
  },
  {
    key: "date",
    section: "evidence",
    label: "Figure date",
    why: "A dated figure shows how much market or product change may have happened since publication.",
    get: ({ product }) => productDate(product) ?? "Not published - verify"
  },
  {
    key: "freshness",
    section: "evidence",
    label: "Review status",
    why: "Stale information is a question to resolve, not a fact to ignore.",
    get: ({ product }) => product.freshness_status && product.freshness_status !== "unknown"
      ? humanize(product.freshness_status)
      : "Unknown"
  },
  {
    key: "question",
    section: "evidence",
    label: "First question to resolve",
    why: "A comparison should leave you with a concrete document or provider question.",
    get: ({ questions_to_ask }) => questions_to_ask?.[0] ?? "Confirm the latest terms with an official source."
  }
];

export function comparisonFieldsForRows(rows: MarketplaceComparisonRow[]) {
  const hasLoans = rows.some(({ product }) => product.product_type === "loan");
  const onlyLoans = rows.length > 0 && rows.every(({ product }) => product.product_type === "loan");
  const fields = MARKETPLACE_COMPARISON_FIELDS.filter((field) =>
    (field.applies?.(rows) ?? true) && (!onlyLoans || !["return", "access"].includes(field.section)) && (!onlyLoans || field.key !== "date")
  );
  const terms = rows.find(({ product }) => product.product_type === "loan" && product.loan_terms)?.product.loan_terms;
  if (!hasLoans || !terms) return fields;
  return [...fields, ...loanFacts(terms).map((fact): MarketplaceComparisonField => ({
    key: fact.key,
    label: fact.label,
    section: ["loan_rate", "loan_apr", "loan_basis", "loan_fees"].includes(fact.key) ? "return" : ["loan_gaps", "loan_date"].includes(fact.key) ? "evidence" : "access",
    why: "Provider-page terms are not a personalised offer. Confirm every cost and obligation in the lender's written quote.",
    get: ({ product }) => product.product_type !== "loan" ? "Not applicable - not a loan" : product.loan_terms
      ? loanFacts(product.loan_terms).find((item) => item.key === fact.key)?.value ?? "Not published - verify"
      : "Not published - verify"
  }))];
}

export function comparisonFieldDiffers(field: MarketplaceComparisonField, rows: MarketplaceComparisonRow[]) {
  return new Set(rows.map((row) => field.get(row).trim().toLowerCase())).size > 1;
}

export function isMissingComparisonValue(value: string) {
  const normalized = value.trim().toLowerCase();
  return normalized.startsWith("not published") || normalized === "unknown" || normalized.includes("unresolved");
}

export function missingComparisonEvidence(row: MarketplaceComparisonRow) {
  if (row.product.product_type === "loan") return row.product.loan_terms?.missing_fields ?? ["Loan terms"];
  return comparisonFieldsForRows([row])
    .filter((field) => field.key !== "freshness" && isMissingComparisonValue(field.get(row)))
    .map((field) => field.label);
}
