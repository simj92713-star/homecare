"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, inputClass } from "@/components/ui/form";
import { formatWon } from "@/lib/utils/format";
import type { PriceItem } from "@/types/domain";

export function OrganizationForm({
  name,
  businessPhone,
}: {
  name: string;
  businessPhone: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const form = new FormData(event.currentTarget);
        const response = await fetch("/api/organization", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: String(form.get("name") ?? ""),
            businessPhone: String(form.get("businessPhone") ?? ""),
          }),
        });
        const body = await response.json().catch(() => ({}));
        setPending(false);
        if (!response.ok) {
          setError(body.error ?? "업체 정보를 저장하지 못했습니다.");
          return;
        }
        router.refresh();
      }}
    >
      {error ? <Alert>{error}</Alert> : null}
      <Field label="업체명">
        <input className={inputClass} name="name" defaultValue={name} required />
      </Field>
      <Field label="업체 연락처">
        <input className={inputClass} name="businessPhone" defaultValue={businessPhone} />
      </Field>
      <Button pending={pending} pendingLabel="저장 중" type="submit">
        저장
      </Button>
    </form>
  );
}

export function PriceManager({
  items,
  canEdit,
}: {
  items: PriceItem[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function save(payload: {
    id?: string;
    name: string;
    unit: string;
    basePrice: number;
    isActive?: boolean;
  }) {
    setError("");
    setPending(true);
    const response = await fetch(payload.id ? `/api/price-items/${payload.id}` : "/api/price-items", {
      method: payload.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "단가표를 저장하지 못했습니다.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {error ? <Alert>{error}</Alert> : null}
      {canEdit ? (
        <form
          className="grid gap-3 rounded-2xl border border-line bg-white p-5 md:grid-cols-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            await save({
              name: String(data.get("name") ?? ""),
              unit: String(data.get("unit") ?? ""),
              basePrice: Number(data.get("basePrice") ?? 0),
            });
            form.reset();
          }}
        >
          <input className={inputClass} name="name" placeholder="항목명" required />
          <input className={inputClass} name="unit" placeholder="단위" defaultValue="대" required />
          <input className={inputClass} name="basePrice" type="number" min={0} step={1} placeholder="기본 가격" required />
          <Button pending={pending} pendingLabel="추가 중" type="submit">
            항목 추가
          </Button>
        </form>
      ) : (
        <p className="text-base text-muted">단가표 변경은 업체 대표만 할 수 있습니다.</p>
      )}
      <ul className="space-y-3">
        {items.length === 0 ? <li className="text-base text-muted">등록된 단가 항목이 없습니다.</li> : null}
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl border border-line bg-white p-4">
            {canEdit ? (
              <form
                className="grid gap-3 md:grid-cols-5"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  await save({
                    id: item.id,
                    name: String(data.get("name") ?? ""),
                    unit: String(data.get("unit") ?? ""),
                    basePrice: Number(data.get("basePrice") ?? 0),
                    isActive: data.get("isActive") === "on",
                  });
                }}
              >
                <input className={inputClass} name="name" defaultValue={item.name} required />
                <input className={inputClass} name="unit" defaultValue={item.unit} required />
                <input className={inputClass} name="basePrice" type="number" min={0} step={1} defaultValue={item.basePrice} required />
                <label className="flex min-h-12 items-center gap-2 text-base">
                  <input name="isActive" type="checkbox" defaultChecked={item.isActive} />
                  사용
                </label>
                <div className="flex gap-2">
                  <Button pending={pending} pendingLabel="수정 중" type="submit" variant="secondary">
                    수정
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    pending={pending}
                    pendingLabel="삭제 중"
                    onClick={async () => {
                      setPending(true);
                      const response = await fetch(`/api/price-items/${item.id}`, { method: "DELETE" });
                      const body = await response.json().catch(() => ({}));
                      setPending(false);
                      if (!response.ok) {
                        setError(body.error ?? "단가 항목을 삭제하지 못했습니다.");
                        return;
                      }
                      router.refresh();
                    }}
                  >
                    삭제
                  </Button>
                </div>
              </form>
            ) : (
              <p>
                {item.name} · {formatWon(item.basePrice)} / {item.unit}
                {item.isActive ? "" : " · 사용 중지"}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
