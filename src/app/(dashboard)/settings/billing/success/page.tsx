import Link from "next/link";
import { redirect } from "next/navigation";
import { canManageOrganization } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import {
  billedAmount,
  nextBillingAt,
  planById,
  subscriptionOrderName,
  type BillingPeriod,
  type PlanId,
} from "@/lib/billing/plans";
import { saveSubscription } from "@/lib/billing/subscription";
import { chargeBillingKey, issueBillingKey, tossCustomerKey } from "@/lib/billing/toss";
import { formatDateTime, formatWon } from "@/lib/utils/format";

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BillingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");
  if (!canManageOrganization(auth.profile.role)) redirect("/settings/billing");

  const params = await searchParams;
  const authKey = firstParam(params.authKey);
  const customerKey = firstParam(params.customerKey);
  const planId = (firstParam(params.planId) ?? "pro") as PlanId;
  const period = (firstParam(params.period) === "yearly" ? "yearly" : "monthly") as BillingPeriod;
  const expectedCustomerKey = tossCustomerKey(auth.profile.organizationId);
  const plan = planById(planId);
  const amount = billedAmount(plan, period);

  if (!authKey || !customerKey) {
    return (
      <BillingResult
        title="카드 등록 정보를 확인하지 못했습니다"
        description="구독 결제 페이지에서 다시 시도해 주세요."
      />
    );
  }

  if (customerKey !== expectedCustomerKey) {
    return (
      <BillingResult
        title="카드 등록 정보가 현재 업체와 다릅니다"
        description="로그인한 대표 계정으로 다시 시도해 주세요."
      />
    );
  }

  const issued = await issueBillingKey(authKey, customerKey);
  if ("error" in issued) {
    return (
      <BillingResult
        title="카드 등록을 완료하지 못했습니다"
        description={issued.error ?? "카드 등록을 완료하지 못했습니다."}
      />
    );
  }

  const orderId = crypto.randomUUID();
  const charged = await chargeBillingKey({
    billingKey: issued.billingKey,
    customerKey,
    amount,
    orderId,
    orderName: subscriptionOrderName(plan, period),
    customerName: auth.profile.name,
    customerEmail: auth.user.email,
  });

  if ("error" in charged) {
    return (
      <BillingResult
        title="첫 정기결제를 완료하지 못했습니다"
        description={charged.error ?? "첫 정기결제를 완료하지 못했습니다."}
      />
    );
  }

  const nextCharge = nextBillingAt(new Date(), period);
  const saved = await saveSubscription(auth.supabase, {
    planId: plan.id,
    period,
    status: "active",
    customerKey,
    billingKey: issued.billingKey,
    cardCompany: issued.cardCompany,
    cardNumber: issued.cardNumber,
    amount,
    nextBillingAt: nextCharge.toISOString(),
    lastOrderId: charged.orderId,
    lastPaymentKey: charged.paymentKey,
  });

  if ("error" in saved) {
    return (
      <BillingResult
        title="구독 정보를 저장하지 못했습니다"
        description="카드 등록과 첫 결제는 진행됐지만 구독 상태를 저장하지 못했습니다. 잠시 후 다시 확인해 주세요."
      />
    );
  }

  return (
    <BillingResult
      title="정기 구독이 시작되었습니다"
      description={`${plan.name} ${period === "yearly" ? "연간" : "월간"} ${formatWon(amount)} 첫 결제가 완료되었습니다. 다음 결제일은 ${formatDateTime(nextCharge.toISOString())}입니다. 테스트 키라서 실제 금액은 청구되지 않습니다.`}
    />
  );
}

function BillingResult({ title, description }: { title: string; description: string }) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      <p className="mt-3 text-sm text-slate-600">{description}</p>
      <Link
        href="/settings/billing"
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-sky-700 px-5 text-sm font-semibold text-white hover:bg-sky-800"
      >
        구독 결제로 돌아가기
      </Link>
    </div>
  );
}
