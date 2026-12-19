import type { SupabaseClient } from "@supabase/supabase-js";
import {
  billedAmount,
  nextBillingAt,
  planById,
  subscriptionOrderName,
  type BillingPeriod,
  type PlanId,
} from "@/lib/billing/plans";
import { chargeBillingKey } from "@/lib/billing/toss";

export type SubscriptionStatus = "active" | "cancelled" | "past_due";

export type PublicSubscription = {
  planId: PlanId;
  period: BillingPeriod;
  status: SubscriptionStatus;
  amount: number;
  cardCompany: string;
  cardNumber: string;
  nextBillingAt: string;
  cancelledAt: string | null;
};

type BillingSubscription = {
  planId: PlanId;
  period: BillingPeriod;
  status: SubscriptionStatus;
  amount: number;
  customerKey: string;
  billingKey: string;
  cardCompany: string;
  cardNumber: string;
  nextBillingAt: string;
};

function asSubscription(value: unknown): PublicSubscription | null {
  if (!value || typeof value !== "object") return null;
  const row = value as PublicSubscription;
  if (!row.planId || !row.period || !row.status) return null;
  return row;
}

export async function getPublicSubscription(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("get_subscription");
  if (error) return null;
  return asSubscription(data);
}

export async function saveSubscription(
  supabase: SupabaseClient,
  input: {
    planId: PlanId;
    period: BillingPeriod;
    status: SubscriptionStatus;
    customerKey: string;
    billingKey: string;
    cardCompany: string;
    cardNumber: string;
    amount: number;
    nextBillingAt: string;
    lastOrderId: string;
    lastPaymentKey: string;
  },
) {
  const { data, error } = await supabase.rpc("save_subscription", {
    p_plan_id: input.planId,
    p_period: input.period,
    p_status: input.status,
    p_customer_key: input.customerKey,
    p_billing_key: input.billingKey,
    p_card_company: input.cardCompany,
    p_card_number: input.cardNumber,
    p_amount: input.amount,
    p_next_billing_at: input.nextBillingAt,
    p_last_order_id: input.lastOrderId,
    p_last_payment_key: input.lastPaymentKey,
  });
  if (error) return { error: error.message };
  return { subscription: asSubscription(data) };
}

export async function cancelCurrentSubscription(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("cancel_subscription");
  if (error) return { error: error.message };
  return { subscription: asSubscription(data) };
}

export async function renewSubscriptionIfDue(
  supabase: SupabaseClient,
  customer: { name: string; email?: string },
) {
  const { data, error } = await supabase.rpc("get_subscription_billing");
  if (error || !data) return getPublicSubscription(supabase);

  const billing = data as BillingSubscription;
  if (billing.status !== "active") return getPublicSubscription(supabase);
  if (new Date(billing.nextBillingAt).getTime() > Date.now()) {
    return getPublicSubscription(supabase);
  }

  const plan = planById(billing.planId);
  const amount = billedAmount(plan, billing.period);
  const orderId = crypto.randomUUID();
  const charged = await chargeBillingKey({
    billingKey: billing.billingKey,
    customerKey: billing.customerKey,
    amount,
    orderId,
    orderName: subscriptionOrderName(plan, billing.period),
    customerName: customer.name,
    customerEmail: customer.email,
  });

  if ("error" in charged) {
    await saveSubscription(supabase, {
      planId: billing.planId,
      period: billing.period,
      status: "past_due",
      customerKey: billing.customerKey,
      billingKey: billing.billingKey,
      cardCompany: billing.cardCompany,
      cardNumber: billing.cardNumber,
      amount,
      nextBillingAt: billing.nextBillingAt,
      lastOrderId: orderId,
      lastPaymentKey: "",
    });
    return getPublicSubscription(supabase);
  }

  await saveSubscription(supabase, {
    planId: billing.planId,
    period: billing.period,
    status: "active",
    customerKey: billing.customerKey,
    billingKey: billing.billingKey,
    cardCompany: billing.cardCompany,
    cardNumber: billing.cardNumber,
    amount,
    nextBillingAt: nextBillingAt(new Date(), billing.period).toISOString(),
    lastOrderId: charged.orderId,
    lastPaymentKey: charged.paymentKey,
  });

  return getPublicSubscription(supabase);
}
