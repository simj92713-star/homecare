"use client";

import { use, useEffect, useState } from "react";
import { PageLoading } from "@/components/ui/loading";
import { formatDate, formatWon } from "@/lib/utils/format";
import type { Quote } from "@/types/domain";

type PrintData = {
  organization: { name: string; businessPhone: string };
  customer: { name: string; phone: string; address: string } | null;
  quote: Quote;
};

export default function QuotePrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<PrintData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/quotes/${id}/print`)
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) {
          setError(body.error ?? "견적서를 불러오지 못했습니다.");
          return;
        }
        setData(body);
      })
      .catch(() => {
        if (active) setError("견적서를 불러오지 못했습니다.");
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <p className="text-base text-red-700">{error}</p>;
  if (!data) return <PageLoading label="견적서를 준비하고 있습니다" />;

  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-6 text-ink">
      <div className="no-print mb-4">
        <button
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-4 text-base font-semibold text-white hover:bg-brand-dark"
          type="button"
          onClick={() => window.print()}
        >
          인쇄 / PDF 저장
        </button>
      </div>
      <header className="mb-6 flex justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">견적서</h1>
          <p>{data.organization.name}</p>
          <p>{data.organization.businessPhone}</p>
        </div>
        <div className="text-right text-base">
          <p>{data.customer?.name}</p>
          <p>{data.customer?.phone}</p>
          <p>{data.customer?.address}</p>
          <p>유효기간 {formatDate(data.quote.validUntil)}</p>
        </div>
      </header>
      <table className="w-full text-base">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">항목</th>
            <th>수량</th>
            <th>단가</th>
            <th className="text-right">금액</th>
          </tr>
        </thead>
        <tbody>
          {data.quote.items.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="py-2">{item.name}</td>
              <td>{item.quantity}</td>
              <td>{formatWon(item.unitPrice)}</td>
              <td className="text-right">{formatWon(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-right">추가 요금 {formatWon(data.quote.extraAmount)}</p>
      <p className="text-right text-lg font-semibold">합계 {formatWon(data.quote.totalAmount)}</p>
      {data.quote.memo ? <p className="mt-6 whitespace-pre-wrap text-base">{data.quote.memo}</p> : null}
    </article>
  );
}
