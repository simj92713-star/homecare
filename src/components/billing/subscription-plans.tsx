"use client";

import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { useEffect, useState } from "react";
import {
  billedAmount,
  displayMonthlyPrice,
  nextBillingAt,
  planById,
  subscriptionPlans,
  type BillingPeriod,
  type PlanId,
} from "@/lib/billing/plans";
import type { PublicSubscription } from "@/lib/billing/subscription";
import { formatDateTime, formatWon } from "@/lib/utils/format";

type SubscriptionPlansProps = {
  canSubscribe: boolean;
  customerKey: string;
  customerName: string;
  customerEmail?: string;
  subscription: PublicSubscription | null;
};

export function SubscriptionPlans({
  canSubscribe,
  customerKey,
  customerName,
  customerEmail,
  subscription,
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
        <p className="text-sm font-medium text-sky-800">정기 구독</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          요금제를 선택하세요
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          카드를 한 번 등록하면 선택한 주기마다 자동으로 결제됩니다.
        </p>
      </div>

      {subscription && activePlan ? (
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">현재 구독</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">요금제</dt>
              <dd className="font-medium text-slate-900">
                {activePlan.name} · {subscription.period === "yearly" ? "연간" : "월간"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">상태</dt>
              <dd className="font-medium text-slate-900">
                {subscription.status === "active"
                  ? "이용 중"
                  : subscription.status === "past_due"
                    ? "결제 실패"
                    : "해지됨"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">등록 카드</dt>
              <dd className="font-medium text-slate-900">
                {subscription.cardCompany || "카드"} {subscription.cardNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">
                {subscription.status === "cancelled" ? "이용 종료 예정" : "다음 결제일"}
              </dt>
              <dd className="font-medium text-slate-900">
                {formatDateTime(subscription.nextBillingAt)}
              </dd>
            </div>
          </dl>
          {canSubscribe && subscription.status !== "cancelled" ? (
            <button
              type="button"
              disabled={pending}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed"
              onClick={() => {
                void cancelSubscription();
              }}
            >
              구독 해지
            </button>
          ) : null}
        </section>
      ) : null}

      <div className="mt-8 flex justify-center">
        <div
          className="inline-flex rounded-full bg-slate-100 p-1"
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
                className={`min-h-10 rounded-full px-5 text-sm font-medium ${
                  selected ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
                onClick={() => {
                  setPeriod(value);
                  setError("");
                }}
              >
                {label}
                {value === "yearly" ? (
                  <span className="ml-2 text-xs font-semibold text-sky-800">2개월 무료</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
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
              className={`rounded-3xl border bg-white p-6 text-left transition ${
                selected
                  ? "border-sky-700 shadow-[0_0_0_1px_#0369a1]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-slate-900">{item.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{item.usageLabel}</p>
                </div>
                <span
                  className={`mt-1 h-5 w-5 rounded-full border ${
                    selected ? "border-[6px] border-sky-700" : "border-slate-300"
                  }`}
                  aria-hidden
                />
              </div>
              <p className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">
                {formatWon(monthly)}
                <span className="ml-1 text-base font-normal text-slate-500">/월</span>
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {period === "yearly"
                  ? `연 ${formatWon(item.yearlyPrice)} 자동 청구`
                  : "매월 자동 청구"}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                {item.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="text-sky-700" aria-hidden>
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

      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">정기결제 요약</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">요금제</dt>
            <dd className="font-medium text-slate-900">
              {plan.name} · {plan.usageLabel}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">결제 주기</dt>
            <dd className="font-medium text-slate-900">
              {period === "yearly" ? "연간 자동 갱신" : "월간 자동 갱신"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">다음 결제일</dt>
            <dd className="font-medium text-slate-900">{nextChargeLabel || "-"}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
            <dt className="text-slate-500">오늘 첫 결제 금액</dt>
            <dd className="text-lg font-semibold text-slate-900">{formatWon(amount)}</dd>
          </div>
        </dl>
        {canSubscribe ? (
          <button
            type="button"
            disabled={pending}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            onClick={() => {
              void startBillingAuth();
            }}
          >
            {pending ? "카드 등록창을 여는 중..." : `${plan.name} 정기 구독 시작`}
          </button>
        ) : (
          <p className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            구독 결제는 대표자만 진행할 수 있습니다.
          </p>
        )}
        {error ? (
          <p className="mt-3 text-center text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : (
          <p className="mt-3 text-center text-xs text-slate-500">
            토스 정기결제 카드 등록창이 열립니다. 등록이 끝나면 첫 구독 금액이 결제되고, 이후에는
            같은 카드로 자동 청구됩니다.
          </p>
        )}
      </section>
    </div>
  );
}
