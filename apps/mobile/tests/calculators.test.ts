import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateBondCoupon,
  calculateChamaTarget,
  calculateEmergencyRunway,
  calculateInflationImpact,
  calculateRuleOf72,
  calculateSavingsGoal
} from "../src/utils/calculators";

test("savings goal calculates required monthly contribution", () => {
  const result = calculateSavingsGoal({ targetAmount: 120000, currentSavings: 0, months: 12, annualRatePercent: 0 });
  assert.equal(result.monthlyContribution, 10000);
  assert.equal(result.gap, 120000);
});

test("emergency runway converts savings into months and weeks", () => {
  const result = calculateEmergencyRunway({ savings: 60000, monthlyExpenses: 20000 });
  assert.equal(result.months, 3);
  assert.equal(result.weeks, 13.04);
});

test("inflation impact estimates future cost", () => {
  const result = calculateInflationImpact({ amountToday: 10000, years: 2, annualInflationPercent: 10 });
  assert.equal(result.futureCost, 12100);
  assert.equal(result.purchasingPower, 8264.46);
});

test("rule of 72 estimates years to double", () => {
  const result = calculateRuleOf72(12);
  assert.equal(result.yearsToDouble, 6);
});

test("chama target splits monthly contribution per member", () => {
  const result = calculateChamaTarget({ targetAmount: 600000, currentSavings: 60000, members: 9, months: 12 });
  assert.equal(result.monthlyPerMember, 5000);
  assert.equal(result.totalMonthlyContribution, 45000);
});

test("bond coupon calculator estimates coupon payment", () => {
  const result = calculateBondCoupon({ faceValue: 100000, annualCouponPercent: 14, paymentsPerYear: 2 });
  assert.equal(result.annualIncome, 14000);
  assert.equal(result.paymentAmount, 7000);
});
