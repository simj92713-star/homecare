"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, inputClass } from "@/components/ui/form";
import { calculateQuote } from "@/lib/pricing/calculate";
import { formatWon, seoulDateInputValue } from "@/lib/utils/format";
import type { PriceItem, Quote, QuoteStatus } from "@/types/domain";
import { quoteStatusLabels } from "@/types/domain";

type Line = {
  key: string;
  priceItemId: string;
  unitPrice: number;
  quantity: number;
};

export function QuoteEditor({
  inquiryId,
  quote,
  priceItems,
}: {
  inquiryId: string;
  quote?: Quote;
  priceItems: PriceItem[];
}) {
  const router = useRouter();
  const selectable = priceItems.filter(
    (item) => item.isActive || quote?.items.some((line) => line.priceItemId === item.id),
  );
  const [lines, setLines] = useState<Line[]>(
    quote
      ? quote.items.map((item) => ({
          key: item.id,
          priceItemId: item.priceItemId ?? "",
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        }))
      : [
          {
            key: "new-1",
            priceItemId: selectable[0]?.id ?? "",
            unitPrice: selectable[0]?.basePrice ?? 0,
            quantity: 1,
          },
        ],
  );
  const [extraAmount, setExtraAmount] = useState(quote?.extraAmount ?? 0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const preview = useMemo(() => {
    try {
      return calculateQuote(
        lines
          .filter((line) => line.priceItemId)
          .map((line) => ({
            priceItemId: line.priceItemId,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
          })),
        extraAmount,
      );
    } catch (caught) {
      return caught instanceof Error ? caught.message : "금액을 계산할 수 없습니다.";
    }
  }, [lines, extraAmount]);

  function updateLine(key: string, patch: Partial<Line>) {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (typeof preview === "string") {
          setError(preview);
          return;
        }
        setPending(true);
        setError("");
        const form = new FormData(event.currentTarget);
        const response = await fetch(
          quote ? `/api/quotes/${quote.id}` : `/api/inquiries/${inquiryId}/quotes`,
          {
            method: quote ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: lines.map((line) => ({
                priceItemId: line.priceItemId,
                quantity: line.quantity,
                unitPrice: line.unitPrice,
              })),
              extraAmount,
              validUntil: String(form.get("validUntil") ?? ""),
              memo: String(form.get("memo") ?? ""),
              status: quote ? String(form.get("status") ?? quote.status) : undefined,
            }),
          },
        );
        const body = await response.json().catch(() => ({}));
        setPending(false);
        if (!response.ok) {
          setError(body.error ?? "견적을 저장하지 못했습니다.");
          return;
        }
        router.push(`/quotes/${body.quote.id}`);
        router.refresh();
      }}
    >
      {error ? <Alert>{error}</Alert> : null}
      {selectable.length === 0 ? (
        <Alert>사용할 수 있는 단가 항목이 없습니다. 설정에서 단가표를 먼저 등록해 주세요.</Alert>
      ) : null}
      <div className="space-y-3">
        {lines.map((line, index) => (
          <div key={line.key} className="grid gap-3 rounded-xl border border-line bg-page p-4 md:grid-cols-4">
            <Field label={`항목 ${index + 1}`}>
              <select
                className={inputClass}
                value={line.priceItemId}
                onChange={(event) => {
                  const item = selectable.find((entry) => entry.id === event.target.value);
                  updateLine(line.key, {
                    priceItemId: event.target.value,
                    unitPrice: item?.basePrice ?? line.unitPrice,
                  });
                }}
              >
                {selectable.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({formatWon(item.basePrice)}/{item.unit})
                  </option>
                ))}
              </select>
            </Field>
            <Field label="수량">
              <input
                className={inputClass}
                type="number"
                min={1}
                step={1}
                value={line.quantity}
                onChange={(event) =>
                  updateLine(line.key, { quantity: Number(event.target.value) })
                }
              />
            </Field>
            <Field label="단가">
              <input
                className={inputClass}
                type="number"
                min={0}
                step={1}
                value={line.unitPrice}
                onChange={(event) =>
                  updateLine(line.key, { unitPrice: Number(event.target.value) })
                }
              />
            </Field>
            <div className="flex items-end">
              <Button
                type="button"
                variant="secondary"
                disabled={lines.length === 1}
                onClick={() => setLines((current) => current.filter((entry) => entry.key !== line.key))}
              >
                삭제
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          setLines((current) => [
            ...current,
            {
              key: crypto.randomUUID(),
              priceItemId: selectable[0]?.id ?? "",
              unitPrice: selectable[0]?.basePrice ?? 0,
              quantity: 1,
            },
          ])
        }
      >
        항목 추가
      </Button>
      <Field label="추가 요금">
        <input
          className={inputClass}
          type="number"
          min={0}
          step={1}
          value={extraAmount}
          onChange={(event) => setExtraAmount(Number(event.target.value))}
        />
      </Field>
      <Field label="유효기간">
        <input
          className={inputClass}
          type="date"
          name="validUntil"
          defaultValue={quote?.validUntil ?? seoulDateInputValue(7)}
          required
        />
      </Field>
      <Field label="견적 설명">
        <textarea className={inputClass} name="memo" rows={3} defaultValue={quote?.memo} />
      </Field>
      {quote ? (
        <Field label="상태">
          <select className={inputClass} name="status" defaultValue={quote.status}>
            {(Object.keys(quoteStatusLabels) as QuoteStatus[]).map((status) => (
              <option key={status} value={status}>
                {quoteStatusLabels[status]}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <div className="rounded-xl bg-brand-soft p-4 text-base">
        {typeof preview === "string" ? (
          <p className="text-red-700">{preview}</p>
        ) : (
          <p className="text-xl font-bold text-ink">합계 {formatWon(preview.totalAmount)}</p>
        )}
      </div>
      <Button
        disabled={selectable.length === 0}
        pending={pending}
        pendingLabel="저장 중"
        type="submit"
        className="w-full sm:w-auto"
      >
        견적 저장
      </Button>
    </form>
  );
}
