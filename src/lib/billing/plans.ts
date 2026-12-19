export type BillingPeriod = "monthly" | "yearly";
export type PlanId = "pro" | "unlimited";

export type SubscriptionPlan = {
  id: PlanId;
  name: string;
  usageLabel: string;
  monthlyPrice: number;
  yearlyMonthlyPrice: number;
  yearlyPrice: number;
  features: string[];
};

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "pro",
    name: "PRO",
    usageLabel: "월 10회 사용",
    monthlyPrice: 19900,
    yearlyMonthlyPrice: 16500,
    yearlyPrice: 19900 * 10,
    features: ["월 10회 사용", "문의·견적·예약 관리", "연간 결제 시 2개월 무료"],
  },
  {
    id: "unlimited",
    name: "무제한",
    usageLabel: "무제한 사용",
    monthlyPrice: 49000,
    yearlyMonthlyPrice: 40800,
    yearlyPrice: 49000 * 10,
    features: ["사용 횟수 제한 없음", "문의·견적·예약 관리", "연간 결제 시 2개월 무료"],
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
