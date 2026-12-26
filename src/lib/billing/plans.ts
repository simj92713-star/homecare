export type BillingPeriod = "monthly" | "yearly";
export type PlanId = "pro" | "unlimited";
export type UsagePlanId = "free" | PlanId;

export const FREE_INQUIRY_LIMIT = 3;
export const PRO_MONTHLY_INQUIRY_LIMIT = 10;

export type SubscriptionPlan = {
  id: PlanId;
  name: string;
  usageLabel: string;
  monthlyPrice: number;
  yearlyMonthlyPrice: number;
  yearlyPrice: number;
  features: string[];
};

export const freePlan = {
  id: "free" as const,
  name: "무료",
  usageLabel: "문의 3건까지",
  monthlyPrice: 0,
  features: [
    "새 문의 3건까지",
    "단가표·사진·견적·예약·인쇄 사용",
    "한도 이후에도 기존 기록 조회",
  ],
};

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "pro",
    name: "PRO",
    usageLabel: "월 문의 10건",
    monthlyPrice: 19900,
    yearlyMonthlyPrice: 16500,
    yearlyPrice: 19900 * 10,
    features: ["매월 새 문의 10건", "문의·견적·예약 관리", "연간 결제 시 2개월 무료"],
  },
  {
    id: "unlimited",
    name: "무제한",
    usageLabel: "문의 제한 없음",
    monthlyPrice: 49000,
    yearlyMonthlyPrice: 40800,
    yearlyPrice: 49000 * 10,
    features: ["문의 등록 제한 없음", "문의·견적·예약 관리", "연간 결제 시 2개월 무료"],
  },
];

export function planById(id: PlanId) {
  return subscriptionPlans.find((plan) => plan.id === id) ?? subscriptionPlans[0];
}

export function billedAmount(plan: SubscriptionPlan, period: BillingPeriod) {
  return period === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
}

export function displayMonthlyPrice(plan: SubscriptionPlan, period: BillingPeriod) {
  return period === "yearly" ? plan.yearlyMonthlyPrice : plan.monthlyPrice;
}

export function subscriptionOrderName(plan: SubscriptionPlan, period: BillingPeriod) {
  return `${plan.name} ${plan.usageLabel} ${period === "yearly" ? "연간" : "월간"} 구독`;
}

export function nextBillingAt(from: Date, period: BillingPeriod) {
  const next = new Date(from.getTime());
  if (period === "yearly") {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next;
}
