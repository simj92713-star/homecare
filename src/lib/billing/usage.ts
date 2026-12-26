import type { SupabaseClient } from "@supabase/supabase-js";
import type { UsagePlanId } from "@/lib/billing/plans";

export type InquiryUsage = {
  planId: UsagePlanId;
  planName: string;
  period: "lifetime" | "month" | "unlimited";
  used: number;
  limit: number | null;
  remaining: number | null;
  canCreate: boolean;
  blockMessage: string | null;
};

function asUsage(value: unknown): InquiryUsage | null {
  if (!value || typeof value !== "object") return null;
  const row = value as InquiryUsage;
  if (!row.planId || typeof row.used !== "number" || typeof row.canCreate !== "boolean") {
    return null;
  }
  return row;
}

export async function getInquiryUsage(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("inquiry_usage");
  if (error) return null;
  return asUsage(data);
}

export function usageSummary(usage: InquiryUsage) {
  if (usage.limit === null) {
    return `${usage.planName} · 이번 달 문의 ${usage.used}건`;
  }
  if (usage.period === "month") {
    return `${usage.planName} · 이번 달 문의 ${usage.used}/${usage.limit}건`;
  }
  return `${usage.planName} · 문의 ${usage.used}/${usage.limit}건`;
}
