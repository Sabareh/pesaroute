export type SavingsGoalInput = {
  targetAmount: number;
  currentSavings: number;
  months: number;
  annualRatePercent: number;
};

export type EmergencyRunwayInput = {
  savings: number;
  monthlyExpenses: number;
};

export type InflationImpactInput = {
  amountToday: number;
  years: number;
  annualInflationPercent: number;
};

export type ChamaTargetInput = {
  targetAmount: number;
  currentSavings: number;
  members: number;
  months: number;
};

export type BondCouponInput = {
  faceValue: number;
  annualCouponPercent: number;
  paymentsPerYear: number;
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function safePositive(value: number, fallback: number): number {
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function calculateSavingsGoal(input: SavingsGoalInput) {
  const targetAmount = safePositive(input.targetAmount, 0);
  const currentSavings = Math.max(0, Number.isFinite(input.currentSavings) ? input.currentSavings : 0);
  const months = Math.max(1, Math.round(safePositive(input.months, 1)));
  const monthlyRate = Math.max(0, input.annualRatePercent) / 100 / 12;
  const currentFutureValue = currentSavings * (1 + monthlyRate) ** months;
  const gap = Math.max(0, targetAmount - currentFutureValue);
  const monthlyContribution =
    monthlyRate > 0 ? (gap * monthlyRate) / ((1 + monthlyRate) ** months - 1) : gap / months;

  return {
    currentFutureValue: roundMoney(currentFutureValue),
    gap: roundMoney(gap),
    monthlyContribution: roundMoney(monthlyContribution)
  };
}

export function calculateEmergencyRunway(input: EmergencyRunwayInput) {
  const savings = Math.max(0, Number.isFinite(input.savings) ? input.savings : 0);
  const monthlyExpenses = safePositive(input.monthlyExpenses, 1);
  const months = savings / monthlyExpenses;

  return {
    months: roundMoney(months),
    weeks: roundMoney(months * 4.345)
  };
}

export function calculateInflationImpact(input: InflationImpactInput) {
  const amountToday = safePositive(input.amountToday, 0);
  const years = Math.max(1, Math.round(safePositive(input.years, 1)));
  const annualInflation = Math.max(0, input.annualInflationPercent) / 100;
  const factor = (1 + annualInflation) ** years;

  return {
    futureCost: roundMoney(amountToday * factor),
    purchasingPower: roundMoney(amountToday / factor),
    inflationFactor: roundMoney(factor)
  };
}

export function calculateRuleOf72(annualRatePercent: number) {
  const rate = safePositive(annualRatePercent, 1);
  return {
    yearsToDouble: roundMoney(72 / rate)
  };
}

export function calculateChamaTarget(input: ChamaTargetInput) {
  const targetAmount = safePositive(input.targetAmount, 0);
  const currentSavings = Math.max(0, Number.isFinite(input.currentSavings) ? input.currentSavings : 0);
  const members = Math.max(1, Math.round(safePositive(input.members, 1)));
  const months = Math.max(1, Math.round(safePositive(input.months, 1)));
  const gap = Math.max(0, targetAmount - currentSavings);

  return {
    gap: roundMoney(gap),
    monthlyPerMember: roundMoney(gap / members / months),
    totalMonthlyContribution: roundMoney(gap / months)
  };
}

export function calculateBondCoupon(input: BondCouponInput) {
  const faceValue = safePositive(input.faceValue, 0);
  const annualCouponPercent = Math.max(0, input.annualCouponPercent);
  const paymentsPerYear = Math.max(1, Math.round(safePositive(input.paymentsPerYear, 1)));
  const annualIncome = faceValue * (annualCouponPercent / 100);

  return {
    annualIncome: roundMoney(annualIncome),
    paymentAmount: roundMoney(annualIncome / paymentsPerYear)
  };
}
