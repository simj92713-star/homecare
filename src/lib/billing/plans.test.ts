import assert from "node:assert/strict";
import { test } from "node:test";
import {
  billedAmount,
  displayMonthlyPrice,
  freePlan,
  nextBillingAt,
  planById,
} from "./plans.ts";

test("free plan stays at three inquiries", () => {
  assert.equal(freePlan.monthlyPrice, 0);
  assert.equal(freePlan.usageLabel, "문의 3건까지");
});

test("PRO prices match the monthly and yearly offers", () => {
  const pro = planById("pro");
  assert.equal(pro.monthlyPrice, 19900);
  assert.equal(displayMonthlyPrice(pro, "yearly"), 16500);
  assert.equal(billedAmount(pro, "yearly"), 199000);
});

test("unlimited prices match the monthly and yearly offers", () => {
  const unlimited = planById("unlimited");
  assert.equal(unlimited.monthlyPrice, 49000);
  assert.equal(displayMonthlyPrice(unlimited, "yearly"), 40800);
  assert.equal(billedAmount(unlimited, "yearly"), 490000);
});

test("next billing date follows the selected period", () => {
  const start = new Date("2026-12-19T00:00:00.000Z");
  assert.equal(nextBillingAt(start, "monthly").toISOString(), "2027-01-19T00:00:00.000Z");
  assert.equal(nextBillingAt(start, "yearly").toISOString(), "2027-12-19T00:00:00.000Z");
});
