export type ComparisonBriefDraft = {
  version: 1;
  updatedAt: string;
  purpose: string;
  timeline: string;
  accessNeed: string;
  downside: string;
  amountMode: "exact" | "range" | "hidden";
  amount: string;
  products: Array<{ slug: string; name: string; provider: string | null }>;
  missingEvidenceCount: number;
  staleCount: number;
  questions: string[];
};

const STORAGE_KEY = "pesaroute_comparison_brief_v1";
const RULES_STORAGE_KEY = "pesaroute_comparison_rules_v1";

export type ComparisonRule = {
  lessonId: number;
  lessonTitle: string;
  rule: string;
  savedAt: string;
};

export function saveComparisonBrief(input: Omit<ComparisonBriefDraft, "version" | "updatedAt">): ComparisonBriefDraft {
  const brief: ComparisonBriefDraft = {
    ...input,
    version: 1,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(brief));
  } catch {
    // Private browsing or strict storage settings may prevent local persistence.
  }
  return brief;
}

export function loadComparisonBrief(): ComparisonBriefDraft | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as ComparisonBriefDraft;
    return parsed.version === 1 && Array.isArray(parsed.products) ? parsed : null;
  } catch {
    return null;
  }
}

export function addComparisonRule(input: Omit<ComparisonRule, "savedAt">): ComparisonRule[] {
  const current = loadComparisonRules().filter((rule) => rule.lessonId !== input.lessonId);
  const next = [...current, { ...input, savedAt: new Date().toISOString() }].slice(-12);
  try {
    localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // The lesson remains usable when local storage is unavailable.
  }
  return next;
}

export function loadComparisonRules(): ComparisonRule[] {
  try {
    const value = localStorage.getItem(RULES_STORAGE_KEY);
    if (!value) return [];
    const parsed = JSON.parse(value) as ComparisonRule[];
    return Array.isArray(parsed) ? parsed.filter((rule) => typeof rule.rule === "string") : [];
  } catch {
    return [];
  }
}
