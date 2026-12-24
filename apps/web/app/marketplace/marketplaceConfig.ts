export type MarketplaceCategory = {
  slug: string;
  title: string;
  description: string;
  productTypes: string[];
  evidence: Array<{ label: string; detail: string }>;
  questions: string[];
  signals: {
    goals: string[];
    timelines: string[];
    access: string[];
  };
  handoff?: { href: string; label: string; note: string };
  evidenceOnly?: boolean;
};

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  {
    slug: "money-market-funds",
    title: "Money market funds",
    description: "Compare access, the basis of the published yield, fees, tax treatment, and how recently the figure was checked.",
    productTypes: ["money_market_fund"],
    evidence: [
      { label: "Published yield", detail: "Rate, whether it is gross or net, and the date it applied." },
      { label: "Access", detail: "Withdrawal cut-off, settlement time, weekends, and any limits." },
      { label: "Costs and tax", detail: "Management fee basis and withholding-tax assumptions." },
      { label: "Provider evidence", detail: "CMA status, official documents, and a dated source." }
    ],
    questions: ["Is the displayed yield gross, net of fees, or net after tax?", "How long can a withdrawal take in the slowest normal case?"],
    signals: { goals: ["emergency_buffer", "near_term_goal", "group_goal"], timelines: ["under_3_months", "3_to_12_months"], access: ["anytime", "within_a_week"] }
  },
  {
    slug: "government-securities",
    title: "Government securities",
    description: "Inspect auction and market terms, maturity, settlement, tax, and the path used to hold the security.",
    productTypes: ["treasury_bill", "treasury_bond", "infrastructure_bond"],
    evidence: [
      { label: "Instrument and tenor", detail: "Bill or bond, issue, maturity date, and remaining term." },
      { label: "Yield basis", detail: "Auction yield, coupon, or secondary-market yield and its date." },
      { label: "Access", detail: "Maturity route, secondary-market liquidity, and settlement timing." },
      { label: "Holding route", detail: "Minimum, CDS or DhowCSD process, charges, and official CBK evidence." }
    ],
    questions: ["Am I comparing an auction yield, coupon, or secondary-market yield?", "What happens if I need the money before maturity?"],
    signals: { goals: ["near_term_goal", "steady_growth", "income"], timelines: ["3_to_12_months", "1_to_3_years", "over_3_years"], access: ["at_maturity", "within_a_week"] }
  },
  {
    slug: "fixed-income-funds",
    title: "Fixed-income funds",
    description: "Compare portfolio mandate, interest-rate risk, valuation, access terms, fees, and current source documents.",
    productTypes: ["fixed_income_fund", "bond_fund", "enhanced_yield_fund"],
    evidence: [
      { label: "Mandate", detail: "What the fund may hold and how much credit or duration risk it may take." },
      { label: "Return basis", detail: "Income, price movement, valuation date, and whether the figure is annualised." },
      { label: "Costs", detail: "Management, trustee, custody, entry, and exit charges where applicable." },
      { label: "Access and downside", detail: "Settlement timing and how values can fall when rates or credit conditions change." }
    ],
    questions: ["What can make the unit price fall?", "Which charges are already reflected in the published return?"],
    signals: { goals: ["steady_growth", "income"], timelines: ["1_to_3_years", "over_3_years"], access: ["within_a_week", "not_sure"] }
  },
  {
    slug: "balanced-multi-asset-funds",
    title: "Balanced and multi-asset funds",
    description: "Understand the asset mix, allocation limits, valuation, fees, volatility, and the period behind any performance figure.",
    productTypes: ["balanced_fund", "multi_asset_fund", "wealth_fund", "special_fund", "alternative_investment_fund"],
    evidence: [
      { label: "Asset allocation", detail: "Current mix, permitted ranges, and how the manager may change them." },
      { label: "Performance period", detail: "Point-to-point or annualised return, valuation date, and benchmark." },
      { label: "Risk", detail: "Equity, bond, currency, concentration, and liquidity exposure." },
      { label: "Costs and access", detail: "All recurring charges, dealing rules, and withdrawal settlement." }
    ],
    questions: ["What risks are hidden inside the current asset mix?", "Is the reported performance comparable across the same period?"],
    signals: { goals: ["steady_growth", "income"], timelines: ["1_to_3_years", "over_3_years"], access: ["within_a_week", "not_sure"] }
  },
  {
    slug: "equity-funds-listed-shares",
    title: "Equity funds and listed shares",
    description: "Separate company or fund quality from recent price movement, then inspect fees, concentration, liquidity, and custody.",
    productTypes: ["equity_fund", "nse_equity", "nse_share_route", "cds_account_route"],
    evidence: [
      { label: "Exposure", detail: "Companies, sectors, concentration, benchmark, and currency." },
      { label: "Price evidence", detail: "Valuation date, market price or NAV, and the period used for performance." },
      { label: "Trading and custody", detail: "Broker, CDS account, settlement, custody, and transaction charges." },
      { label: "Downside", detail: "Volatility, liquidity, company risk, and the possibility of capital loss." }
    ],
    questions: ["How concentrated is the exposure?", "Which dealing and custody costs apply before I can realise a return?"],
    signals: { goals: ["steady_growth", "income"], timelines: ["over_3_years"], access: ["not_sure", "within_a_week"] }
  },
  {
    slug: "shariah-funds",
    title: "Shariah-compliant funds",
    description: "Check the mandate, Shariah oversight, asset mix, purification policy, fees, access, and current provider evidence.",
    productTypes: ["shariah_fund"],
    evidence: [
      { label: "Shariah governance", detail: "Board or adviser, screening method, and purification policy." },
      { label: "Asset mix", detail: "Permitted holdings, concentration, and currency exposure." },
      { label: "Return evidence", detail: "Basis, period, valuation date, and whether costs are reflected." },
      { label: "Access and fees", detail: "Minimums, settlement timing, and all disclosed charges." }
    ],
    questions: ["Who provides Shariah oversight and how often is compliance reviewed?", "What does the return figure include or exclude?"],
    signals: { goals: ["near_term_goal", "steady_growth", "income"], timelines: ["3_to_12_months", "1_to_3_years", "over_3_years"], access: ["within_a_week", "not_sure"] }
  },
  {
    slug: "saccos",
    title: "SACCO deposits and share capital",
    description: "Keep member deposits, non-withdrawable share capital, dividends, rebates, loan rules, and exit terms separate.",
    productTypes: ["sacco_deposit", "sacco_share_capital"],
    evidence: [
      { label: "Regulatory status", detail: "Current SASRA status and the legal entity you would join." },
      { label: "Member money", detail: "Deposits, share capital, minimum shares, and which amounts can be withdrawn." },
      { label: "Returns", detail: "Dividend or interest basis, declaration period, and audited-report evidence." },
      { label: "Obligations", detail: "Loan multiplier, guarantor exposure, charges, and exit timeline." }
    ],
    questions: ["Which part of my money can I withdraw when I leave?", "What obligations could I take on as a borrower or guarantor?"],
    signals: { goals: ["group_goal", "steady_growth", "income"], timelines: ["1_to_3_years", "over_3_years"], access: ["not_sure", "at_maturity"] }
  },
  {
    slug: "fixed-deposits",
    title: "Bank fixed deposits",
    description: "Compare term, effective annual rate, minimum, compounding, early-withdrawal cost, tax, and institution evidence.",
    productTypes: ["fixed_deposit"],
    evidence: [
      { label: "Term and rate", detail: "Deposit period, rate basis, compounding, and quote date." },
      { label: "Early access", detail: "Penalty, lost interest, notice requirements, and settlement." },
      { label: "Minimum and renewal", detail: "Opening amount, top-ups, maturity instruction, and rollover terms." },
      { label: "Institution evidence", detail: "Regulatory status, official tariff or term sheet, and tax treatment." }
    ],
    questions: ["What is the exact value at maturity after tax and charges?", "What would I receive if I exited early?"],
    signals: { goals: ["near_term_goal", "income"], timelines: ["3_to_12_months", "1_to_3_years"], access: ["at_maturity"] }
  },
  {
    slug: "reits",
    title: "Real estate investment trusts",
    description: "Inspect the listed price, distribution history, property exposure, occupancy, leverage, fees, and market liquidity.",
    productTypes: ["reit"],
    evidence: [
      { label: "Property exposure", detail: "Assets, tenants, occupancy, geography, and concentration." },
      { label: "Distribution", detail: "Historical distribution, period, yield calculation, and sustainability." },
      { label: "Market access", detail: "NSE price, trading liquidity, spread, broker, and settlement." },
      { label: "Structure and costs", detail: "Manager, trustee, leverage, recurring fees, and CMA documents." }
    ],
    questions: ["How easily could I sell at a fair price?", "What supports the latest distribution and could reduce it?"],
    signals: { goals: ["steady_growth", "income"], timelines: ["over_3_years"], access: ["not_sure", "within_a_week"] }
  },
  {
    slug: "global-investing",
    title: "Global investing routes",
    description: "Compare the legal route, custody, foreign-exchange exposure, total fees, tax, underlying assets, and withdrawal path.",
    productTypes: ["global_stock_route", "global_etf_route"],
    evidence: [
      { label: "Legal and custody route", detail: "Entity, regulator, asset ownership, custodian, and account protection." },
      { label: "Underlying exposure", detail: "Index or holdings, concentration, domicile, and currency." },
      { label: "Total cost", detail: "FX spread, platform, fund, trading, custody, and withdrawal charges." },
      { label: "Tax and access", detail: "Withholding, local obligations, settlement, and transfer restrictions." }
    ],
    questions: ["Who legally holds the asset and under which regulator?", "What is the full cost of funding, holding, and withdrawing?"],
    signals: { goals: ["steady_growth", "income"], timelines: ["over_3_years"], access: ["not_sure"] }
  },
  {
    slug: "pensions-insurance",
    title: "Pensions and insurance-linked products",
    description: "Separate insurance cover from investment value, then compare contribution rules, charges, access restrictions, and transfer terms.",
    productTypes: ["pension_product", "insurance_linked_investment"],
    evidence: [
      { label: "Product structure", detail: "Insurance, pension, investment components, and the legal provider." },
      { label: "Charges", detail: "Allocation, policy, fund, surrender, adviser, and other recurring costs." },
      { label: "Access", detail: "Vesting, withdrawal, transfer, surrender, and maturity conditions." },
      { label: "Illustration evidence", detail: "Guaranteed and non-guaranteed values, assumptions, and current documents." }
    ],
    questions: ["Which values are guaranteed and which are only illustrations?", "What would I receive if I stopped or transferred early?"],
    signals: { goals: ["steady_growth", "income"], timelines: ["over_3_years"], access: ["at_maturity"] }
  },
  {
    slug: "crypto-risk",
    title: "Crypto risk routes",
    description: "Use this area to understand custody, volatility, fraud, platform, transfer, and recovery risk before considering exposure.",
    productTypes: ["bitcoin_route", "bitcoin_crypto_risk_route"],
    evidence: [
      { label: "Custody", detail: "Who controls keys, recovery process, insolvency treatment, and withdrawal rules." },
      { label: "Platform evidence", detail: "Legal entity, jurisdiction, fees, spreads, and operational history." },
      { label: "Price risk", detail: "Volatility, liquidity, concentration, and the possibility of permanent loss." },
      { label: "Fraud controls", detail: "No seed-phrase sharing, no guaranteed returns, and independently verified addresses." }
    ],
    questions: ["Could I recover access without trusting one person or device?", "Which loss scenarios are not covered by the platform?"],
    signals: { goals: ["steady_growth"], timelines: ["over_3_years"], access: ["not_sure"] }
  },
  {
    slug: "land",
    title: "Land checks",
    description: "Land needs document, parcel, seller, access, planning, and professional checks before price comparison becomes useful.",
    productTypes: ["land_due_diligence"],
    evidence: [
      { label: "Parcel identity", detail: "Title details, registry search, survey map, beacons, and physical location." },
      { label: "Seller authority", detail: "Identity, ownership, consent, succession, company, or power-of-attorney evidence." },
      { label: "Use and access", detail: "Planning, zoning, road access, utilities, rates, and encumbrances." },
      { label: "Independent review", detail: "Your advocate, surveyor, valuer, and documented payment conditions." }
    ],
    questions: ["Does the physical parcel match the registry and survey evidence?", "What must be independently verified before any deposit?"],
    signals: { goals: ["land_deposit"], timelines: ["3_to_12_months", "1_to_3_years"], access: ["not_sure"] },
    handoff: { href: "/land-decision-safety", label: "Open Land Decision Safety", note: "Continue with the dedicated before-deposit checklist and professional-review boundary." }
  },
  {
    slug: "loans-credit",
    title: "Loans and credit",
    description: "Compare the total cost and obligations of credit, not only the monthly payment or advertised interest rate.",
    productTypes: ["loan"],
    evidence: [
      { label: "Effective cost", detail: "APR or effective rate, all fees, insurance, and the assumptions behind the quote." },
      { label: "Total repayment", detail: "Amount received, instalments, dates, and total cash repaid." },
      { label: "Security and obligations", detail: "Collateral, guarantors, deductions, set-off rights, and collection terms." },
      { label: "Stress and exit", detail: "Late charges, restructuring, early repayment, default, and complaint route." }
    ],
    questions: ["What is the total amount I will repay in shillings?", "What can the lender or guarantor lose if repayment goes wrong?"],
    signals: { goals: ["near_term_goal", "group_goal"], timelines: ["under_3_months", "3_to_12_months", "1_to_3_years"], access: ["not_sure"] },
    evidenceOnly: false
  },
  {
    slug: "other-published-products",
    title: "Other published products",
    description: "Inspect products that do not yet fit a dedicated evidence model without hiding their missing fields.",
    productTypes: ["other"],
    evidence: [
      { label: "Legal structure", detail: "What the product is, who provides it, and who regulates it." },
      { label: "Return and downside", detail: "How value may change and what loss, delay, or obligation is possible." },
      { label: "Costs and access", detail: "All charges, minimums, lock-ups, and withdrawal conditions." },
      { label: "Current sources", detail: "Official documents, dates, and unresolved facts." }
    ],
    questions: ["Which established product structure does this most closely resemble?", "Which material facts are still missing or out of date?"],
    signals: { goals: ["near_term_goal", "steady_growth", "income"], timelines: ["not_sure"], access: ["not_sure"] }
  }
];

const CATEGORY_BY_SLUG = new Map(MARKETPLACE_CATEGORIES.map((category) => [category.slug, category]));

export function getMarketplaceCategory(slug: string): MarketplaceCategory | undefined {
  return CATEGORY_BY_SLUG.get(slug);
}

export function marketplaceCategoryForType(productType: string): MarketplaceCategory | undefined {
  return MARKETPLACE_CATEGORIES.find((category) => category.productTypes.includes(productType));
}

export function marketplaceCategoryCount(category: MarketplaceCategory, counts: Record<string, number>): number {
  return category.productTypes.reduce((total, productType) => total + (counts[productType] ?? 0), 0);
}
