import assert from "node:assert/strict";
import test from "node:test";
import { conceptKind, conceptNumbers, editorialTopic } from "../apps/web/app/lib/editorial";
import { allocationExample, allocationTiles, EXAMPLE_TOTAL, TILE_VALUE } from "../apps/web/app/lib/moneyScene";
import { learningVisual, visualStories } from "../apps/web/app/lib/learningVisuals";
import { requirementsFromPlan } from "../apps/web/app/lib/comparisonRequirements";

test("visual subjects are distinct and do not fall back to an unrelated photo", () => {
  for (const [subject, expected] of [["The pooled-money picture", "pool"], ["Government securities", "access"], ["Bank deposits", "access"], ["Loans and credit", "credit"], ["Shariah-compliant funds", "agreement"], ["Balanced and multi-asset", "allocation"], ["MMF fees and charges", "costs"], ["Check the provider", "evidence"]]) {
    assert.equal(learningVisual(subject), expected);
  }
  assert.equal(learningVisual("Start with the job your money must do"), "buffer");
  assert.equal(learningVisual("The income-gap scenario"), "buffer");
  assert.equal(learningVisual("portfolio allocation"), "allocation");
  for (const kind of Object.keys(visualStories)) assert.equal(learningVisual(kind), kind);
  for (const story of Object.values(visualStories)) {
    assert.equal(story.steps.length, 3);
    assert.equal(story.captions.length, 3);
  }
});

test("full comparison carries plan meaning without a hidden change of requirements", () => {
  assert.deepEqual(requirementsFromPlan({ goal: "near_term_goal", timeline: "1_to_3_years", access: "within_a_week" }), {
    purpose: "Fund a goal within three years", timeline: "1 - 3 years", access: "Within a week is acceptable"
  });
  for (const invalid of [null, [], "plan", { goal: "toString", timeline: "nope", access: 9 }]) {
    assert.deepEqual(requirementsFromPlan(invalid), { purpose: "Not set", timeline: "Not set", access: "Not set" });
  }
});

test("expense animation transfers only buffer tiles and leaves every goal tile stationary", () => {
  for (let reserved = 0; reserved <= EXAMPLE_TOTAL; reserved += TILE_VALUE) {
    for (let expense = 0; expense <= EXAMPLE_TOTAL; expense += TILE_VALUE) {
      const before = allocationTiles(allocationExample(reserved, expense, 1));
      const result = allocationExample(reserved, expense, 2);
      const after = allocationTiles(result);
      after.forEach((tile, index) => {
        if (before[index].destination === 1) assert.deepEqual(tile, before[index]);
        if (tile.destination === 2) assert.equal(before[index].destination, 0);
      });
      assert.equal(after.filter(tile => tile.destination === 2).length * TILE_VALUE, result.paid);
    }
  }
});

test("3D allocation preserves every shilling through all steps and boundaries", () => {
  for (const buffer of [-5000, 0, 2500, 20000, 50000, 100000, NaN, Infinity]) {
    for (const expense of [0, 10000, 50000, 999999, NaN]) {
      for (const stage of [0, 1, 2]) {
        const result = allocationExample(buffer, expense, stage);
        assert.equal(result.buffer + result.goal + result.paid, EXAMPLE_TOTAL);
        for (const value of [result.buffer, result.goal, result.paid]) {
          assert(value >= 0);
          assert.equal(value % TILE_VALUE, 0);
        }
        if (stage < 2) assert.equal(result.paid, 0);
      }
    }
  }
});
test("3D expense never quietly draws from the longer-term goal", () => {
  const result = allocationExample(10000, 30000, 2);
  assert.equal(result.paid, 10000);
  assert.equal(result.buffer, 0);
  assert.equal(result.goal, 40000);
  assert.equal(result.shortfall, 20000);
});

test("costs and buffer examples conserve the starting amount at every boundary", () => {
  for (const kind of ["return", "buffer"] as const) {
    for (const value of [-1, 0, 250, 20000, 60000, 1e9, NaN, Infinity]) {
      const result = conceptNumbers(kind, value);
      assert.equal(result.left + result.used, result.start);
      assert(result.left >= 0 && result.used >= 0);
    }
  }
});
test("access gap ends at maturity, not after it", () => {
  assert.equal(conceptNumbers("access", 60).left, 31);
  assert.equal(conceptNumbers("access", 91).left, 0);
  assert.equal(conceptNumbers("access", 120).left, 0);
});
test("covers and explanations follow the topic", () => {
  assert.equal(editorialTopic("Money market funds"), "mmf");
  assert.equal(editorialTopic("Land boundaries"), "land");
  assert.equal(editorialTopic("Treasury bills"), "time");
  assert.equal(conceptKind("Fees and net outcome"), "return");
  assert.equal(conceptKind("Maturity and access"), "access");
  assert.equal(conceptKind("Emergency buffer"), "buffer");
  assert.equal(conceptKind("Match the timeline before comparing returns"), "access");
  assert.equal(conceptKind("An emergency buffer, before returns"), "buffer");
});
