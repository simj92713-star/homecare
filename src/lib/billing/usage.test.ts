import assert from "node:assert/strict";
import { test } from "node:test";
import { FREE_INQUIRY_LIMIT, PRO_MONTHLY_INQUIRY_LIMIT, freePlan, planById } from "./plans.ts";
import { usageSummary, type InquiryUsage } from "./usage.ts";

test("free and paid inquiry limits match the launch policy", () => {
  assert.equal(FREE_INQUIRY_LIMIT, 3);
  assert.equal(PRO_MONTHLY_INQUIRY_LIMIT, 10);
  assert.equal(freePlan.usageLabel, "문의 3건까지");
  assert.equal(planById("pro").usageLabel, "월 문의 10건");
  assert.equal(planById("unlimited").usageLabel, "문의 제한 없음");
});

test("usage summary explains remaining free and monthly counts", () => {
  const free: InquiryUsage = {
    planId: "free",
    planName: "무료",
    period: "lifetime",
    used: 1,
    limit: 3,
    remaining: 2,
    canCreate: true,
    blockMessage: null,
  };
  const pro: InquiryUsage = {
    planId: "pro",
    planName: "PRO",
    period: "month",
    used: 4,
    limit: 10,
    remaining: 6,
    canCreate: true,
    blockMessage: null,
  };

  assert.equal(usageSummary(free), "무료 · 문의 1/3건");
  assert.equal(usageSummary(pro), "PRO · 이번 달 문의 4/10건");
});
