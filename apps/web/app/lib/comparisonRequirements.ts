export const GOAL_LABELS = {
  emergency_buffer: "Build an emergency buffer",
  near_term_goal: "Fund a goal within three years",
  steady_growth: "Grow money over the long term",
  group_goal: "Plan with a chama or group",
  income: "Explore a regular income route"
};
export const TIMELINE_LABELS = {
  under_3_months: "Under 3 months",
  "3_to_12_months": "3 - 12 months",
  "1_to_3_years": "1 - 3 years",
  over_3_years: "More than 3 years"
};
export const ACCESS_LABELS = {
  anytime: "I may need it at any time",
  within_a_week: "Within a week is acceptable",
  at_maturity: "I can wait until maturity",
  not_sure: "I am not sure yet"
};

export function requirementsFromPlan(value: unknown) {
  const plan = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const label = (labels: Record<string, string>, key: unknown) => typeof key === "string" && Object.hasOwn(labels, key) ? labels[key] : "Not set";
  return { purpose: label(GOAL_LABELS, plan.goal), timeline: label(TIMELINE_LABELS, plan.timeline), access: label(ACCESS_LABELS, plan.access) };
}
