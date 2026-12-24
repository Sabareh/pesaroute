export type VisualKind = "pool" | "access" | "costs" | "buffer" | "evidence" | "credit" | "allocation" | "agreement";

export const visualStories: Record<VisualKind, { title: string; background: string; alt: string; steps: readonly [string, string, string]; captions: readonly [string, string, string] }> = {
  pool: {
    title: "From contributions to a shared pool", background: "#DCF4F1",
    alt: "Three sets of contribution blocks join a single fund pool, keeping their distinct colours.",
    steps: ["Contribute", "Pool", "Hold investments"],
    captions: ["Your contribution joins contributions from other investors. The coloured blocks represent different contributions, not returns.", "The fund combines these contributions into a pool. Pooling does not guarantee your capital or return.", "The fund holds investments under its mandate. Read the actual holdings, charges, and withdrawal terms in its documents."]
  },
  access: {
    title: "Two dates, one decision", background: "#FDE8DF",
    alt: "A dimensional calendar separates an earlier need date from a later access date.",
    steps: ["Need date", "Access date", "Check the gap"],
    captions: ["Start with the earliest date you may need your money.", "Now locate the product's stated access or maturity date. Do not assume these are the same.", "When your need comes first, the gap matters. Verify whether early access is possible and what it costs."]
  },
  costs: {
    title: "What leaves, and what remains", background: "#EAE5FA",
    alt: "A stack of twelve blocks separates into three cost blocks and nine remaining blocks.",
    steps: ["Start", "Deduct costs", "What remains"],
    captions: ["Illustration: start with 12 equal units of gross income. These are units, not a quoted rate.", "In this example, 3 units are deducted as costs. This is not a provider's fee or tax schedule.", "9 units remain: 12 minus 3. Use the actual fee and tax basis before applying this relationship to a product."]
  },
  buffer: {
    title: "Give accessible money its own job", background: "#E1F0F9",
    alt: "An accessible reserve and a separate goal stack; an expense uses only the reserve.",
    steps: ["Separate", "Expense", "Review"],
    captions: ["Separate your accessible reserve from money you can leave toward a longer-term goal.", "An unexpected expense uses the reserve. The goal allocation does not move in this illustration.", "After an expense, review what remains in the reserve and how you will rebuild it. This is a relationship, not a recommended allocation."]
  },
  evidence: {
    title: "A claim needs supporting evidence", background: "#FBE4E9",
    alt: "Three sculpted documents expose separate highlighted fields for a claim, its source, and an unresolved question.",
    steps: ["Claim", "Source", "Unresolved"],
    captions: ["Identify the exact claim you are being asked to trust.", "Look for the supporting document, issuer, date, and conditions. A document's appearance is not proof of authenticity.", "Keep unanswered questions visible. A supplied field is not the same as a check you have independently completed."]
  },
  credit: {
    title: "Borrowing creates a repayment path", background: "#FDECCF",
    alt: "A sequence of diminishing balance blocks accompanies separate repayment tiles.",
    steps: ["Borrow", "Repay", "Count the costs"],
    captions: ["Begin with the amount you would receive, not just the advertised limit.", "Each scheduled payment can contain principal and other charges. Check the actual schedule.", "Compare the total repayable, fees, timing, and penalties. This simplified shape does not calculate interest or an amortisation schedule."]
  },
  allocation: {
    title: "Look inside the allocation", background: "#E2ECFA",
    alt: "Different-coloured investment blocks separate into three holdings groups.",
    steps: ["Whole amount", "Holdings", "Concentration"],
    captions: ["An account or fund name does not tell you everything about what you own.", "Separate the underlying holdings into groups you can understand.", "Check whether different products expose you to the same risks. These group sizes are illustrative, not a portfolio recommendation."]
  },
  agreement: {
    title: "Understand the agreement", background: "#E0F2E6",
    alt: "Two facing document leaves connect to a common agreement with highlighted terms.",
    steps: ["Structure", "Obligations", "Independent checks"],
    captions: ["Start with how the product or group agreement is structured.", "Read what each party must do, the costs, and the exit conditions.", "Check the relevant governance or Shariah documentation where applicable. This illustration does not certify a product or agreement."]
  }
};

export function learningVisual(subject: string): VisualKind {
  if (Object.hasOwn(visualStories, subject)) return subject as VisualKind;
  if (/sharia|islamic|sacco|chama|agreement|governance|group saving/i.test(subject)) return "agreement";
  if (/loan|credit|borrow|repay|debt/i.test(subject)) return "credit";
  if (/fee|tax|charge|net outcome|yield|return.*keep|cost.*return/i.test(subject)) return "costs";
  if (/pool|money.market|\bmmf\b|contribut.*fund/i.test(subject)) return "pool";
  if (/matur|access|treasury|government securit|withdraw|liquid|timeline|time horizon|deposit/i.test(subject)) return "access";
  if (/emergency|buffer|income.gap|foundations|first salary|budget|goal|saving|job.*money|money.*job|purpose/i.test(subject)) return "buffer";
  if (/diversif|allocation|portfolio|balanced|multi.asset|equity|equities|stock|global|concentration|risk/i.test(subject)) return "allocation";
  return "evidence";
}
