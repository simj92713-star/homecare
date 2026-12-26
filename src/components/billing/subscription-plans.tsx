"use client";

import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  billedAmount,
  displayMonthlyPrice,
  freePlan,
  nextBillingAt,
  planById,
  subscriptionPlans,
  type BillingPeriod,
  type PlanId,
} from "@/lib/billing/plans";
import type { PublicSubscription } from "@/lib/billing/subscription";
import { usageSummary, type InquiryUsage } from "@/lib/billing/usage";
import { Spinner } from "@/components/ui/loading";
import { formatDateTime, formatWon } from "@/lib/utils/format";

type SubscriptionPlansProps = {
  canSubscribe: boolean;
  customerKey: string;
  customerName: string;
  customerEmail?: string;
  subscription: PublicSubscription | null;
  usage: InquiryUsage | null;
};

export function SubscriptionPlans({
  canSubscribe,
  customerKey,
  customerName,
  customerEmail,
  subscription,
  usage,
}: SubscriptionPlansProps) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const [planId, setPlanId] = useState<PlanId>("pro");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const plan = planById(planId);
  const amount = billedAmount(plan, period);
  const [nextChargeLabel, setNextChargeLabel] = useState("");
  const activePlan = subscription ? planById(subscription.planId) : null;

  useEffect(() => {
    setNextChargeLabel(formatDateTime(nextBillingAt(new Date(), period).toISOString()));
  }, [period]);

  async function startBillingAuth() {
    const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;
    if (!clientKey) {
      setError("토스 클라이언트 키가 없습니다. .env.local을 확인해 주세요.");
      return;
    }

    setPending(true);
    setError("");

    try {
      const tossPayments = await loadTossPayments(clientKey);
      const payment = tossPayments.payment({ customerKey });
      const origin = window.location.origin;
      const query = new URLSearchParams({ planId, period }).toString();

      await payment.requestBillingAuth({
        method: "CARD",
        successUrl: `${origin}/settings/billing/success?${query}`,
        failUrl: `${origin}/settings/billing/fail?${query}`,
        customerName,
        customerEmail: customerEmail || undefined,
      });
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "카드 등록창을 열지 못했습니다.";
      if (!message.includes("취소") && !message.toLowerCase().includes("cancel")) {
        setError(message);
      }
    } finally {
      setPending(false);
    }
  }

  async function cancelSubscription() {
    setPending(true);
    setError("");
    const response = await fetch("/api/billing/cancel", { method: "POST" });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!response.ok) {
      setError(body?.error ?? "구독을 해지하지 못했습니다.");
      return;
    }
    window.location.reload();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <p className="text-base font-semibold text-brand-dark">정기 구독</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          요금제를 선택하세요
        </h1>
        <p className="mt-2 text-base text-muted">
          무료는 문의 3건까지입니다. 카드를 한 번 등록하면 선택한 주기마다 자동으로 결제됩니다.
        </p>
      </div>

      {usage ? (
        <section className="mt-6 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-bold text-ink">현재 이용</h2>
          <p className="mt-3 text-base font-semibold text-ink">{usageSummary(usage)}</p>
          <p className="mt-1 text-base text-muted">
            {usage.planId === "free"
              ? "결제 전에는 새 문의 3건까지 등록할 수 있습니다."
              : "문의 1건이 1회입니다. 견적과 예약은 추가로 세지 않습니다."}
          </p>
        </section>
      ) : null}

      {subscription && activePlan ? (
        <section className="mt-6 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-bold text-ink">현재 구독</h2>
          <dl className="mt-4 space-y-3 text-base">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">요금제</dt>
              <dd className="font-semibold text-ink">
                {activePlan.name} · {subscription.period === "yearly" ? "연간" : "월간"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">상태</dt>
              <dd className="font-semibold text-ink">
                {subscription.status === "active"
                  ? "이용 중"
                  : subscription.status === "past_due"
                    ? "결제 실패"
                    : "해지됨"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">등록 카드</dt>
              <dd className="font-semibold text-ink">
                {subscription.cardCompany || "카드"} {subscription.cardNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                {subscription.status === "cancelled" ? "이용 종료 예정" : "다음 결제일"}
              </dt>
              <dd className="font-semibold text-ink">
                {formatDateTime(subscription.nextBillingAt)}
              </dd>
            </div>
          </dl>
          {canSubscribe && subscription.status !== "cancelled" ? (
            <button
              type="button"
              disabled={pending}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line px-4 text-base font-semibold text-ink hover:bg-page disabled:cursor-wait disabled:opacity-70"
              onClick={() => {
                void cancelSubscription();
              }}
            >
              {pending ? <Spinner className="h-5 w-5" /> : null}
              {pending ? "해지 중" : "구독 해지"}
            </button>
          ) : null}
        </section>
      ) : null}

      <div className="mt-8 flex justify-center">
        <div
          className="inline-flex rounded-full bg-brand-soft p-1"
          role="tablist"
          aria-label="결제 주기"
        >
          {(
            [
              ["monthly", "월간"],
              ["yearly", "연간"],
            ] as const
          ).map(([value, label]) => {
            const selected = period === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`min-h-12 rounded-full px-5 text-base font-semibold ${
                  selected ? "bg-white text-ink shadow-sm" : "text-muted"
                }`}
                onClick={() => {
                  setPeriod(value);
                  setError("");
                }}
              >
                {label}
                {value === "yearly" ? (
                  <span className="ml-2 text-sm font-semibold text-brand-dark">2개월 무료</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <section className="rounded-2xl border border-line bg-white p-6">
          <p className="text-xl font-bold text-ink">{freePlan.name}</p>
          <p className="mt-1 text-base text-muted">{freePlan.usageLabel}</p>
          <p className="mt-6 text-3xl font-bold tracking-tight text-ink">
            {formatWon(freePlan.monthlyPrice)}
            <span className="ml-1 text-base font-normal text-muted">/월</span>
          </p>
          <p className="mt-1 text-base text-muted">카드 등록 없이 시작</p>
          <ul className="mt-5 space-y-2 text-base text-ink">
            {freePlan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span className="text-brand" aria-hidden>
                  ✓
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>
        {subscriptionPlans.map((item) => {
          const selected = item.id === planId;
          const monthly = displayMonthlyPrice(item, period);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setPlanId(item.id);
                setError("");
              }}
              className={`rounded-2xl border bg-white p-6 text-left transition ${
                selected
                  ? "border-brand shadow-[0_0_0_1px_#1f7a62]"
                  : "border-line hover:border-brand/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xl font-bold text-ink">{item.name}</p>
                  <p className="mt-1 text-base text-muted">{item.usageLabel}</p>
                </div>
                <span
                  className={`mt-1 h-5 w-5 rounded-full border ${
                    selected ? "border-[6px] border-brand" : "border-line"
                  }`}
                  aria-hidden
                />
              </div>
              <p className="mt-6 text-3xl font-bold tracking-tight text-ink">
                {formatWon(monthly)}
                <span className="ml-1 text-base font-normal text-muted">/월</span>
              </p>
              <p className="mt-1 text-base text-muted">
                {period === "yearly"
                  ? `연 ${formatWon(item.yearlyPrice)} 자동 청구`
                  : "매월 자동 청구"}
              </p>
              <ul className="mt-5 space-y-2 text-base text-ink">
                {item.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="text-brand" aria-hidden>
                      ✓
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold text-ink">정기결제 요약</h2>
        <dl className="mt-4 space-y-3 text-base">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">요금제</dt>
            <dd className="font-semibold text-ink">
              {plan.name} · {plan.usageLabel}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">결제 주기</dt>
            <dd className="font-semibold text-ink">
              {period === "yearly" ? "연간 자동 갱신" : "월간 자동 갱신"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">다음 결제일</dt>
            <dd className="font-semibold text-ink">{nextChargeLabel || "-"}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-3">
            <dt className="text-muted">오늘 첫 결제 금액</dt>
            <dd className="text-xl font-bold text-ink">{formatWon(amount)}</dd>
          </div>
        </dl>
        {canSubscribe ? (
          <button
            type="button"
            disabled={pending}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:bg-muted"
            onClick={() => {
              void startBillingAuth();
            }}
          >
            {pending ? <Spinner className="h-5 w-5" /> : null}
            {pending ? "카드 등록창을 여는 중" : `${plan.name} 정기 구독 시작`}
          </button>
        ) : (
          <p className="mt-5 rounded-2xl bg-page px-4 py-3 text-base text-muted">
            구독 결제는 대표자만 진행할 수 있습니다.
          </p>
        )}
        {error ? (
          <p className="mt-3 text-center text-base text-red-700" role="alert">
            {error}
          </p>
        ) : (
          <p className="mt-3 text-center text-sm text-muted">
            토스 정기결제 카드 등록창이 열립니다. 등록이 끝나면 첫 구독 금액이 결제되고, 이후에는
            같은 카드로 자동 청구됩니다.{" "}
            <Link href="/refund" className="font-semibold text-brand-dark underline">
              환불 정책
            </Link>
            을 확인한 뒤 진행해 주세요.
          </p>
        )}
      </section>
    </div>
  );
}
