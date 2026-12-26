"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, inputClass } from "@/components/ui/form";
import { photoRejectionReason } from "@/lib/uploads/photos";
import { inquirySources } from "@/types/domain";

type Initial = {
  name: string;
  phone: string;
  address: string;
  source: string;
  memo: string;
};

export function InquiryForm({
  mode,
  inquiryId,
  initial,
}: {
  mode: "create" | "edit";
  inquiryId?: string;
  initial?: Initial;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFields({});
    setPending(true);
    const form = new FormData(event.currentTarget);
    const files = form
      .getAll("photos")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    for (const file of files) {
      const reason = photoRejectionReason(file);
      if (reason) {
        setError(reason);
        setPending(false);
        return;
      }
    }

    const payload = {
      customer: {
        name: String(form.get("name") ?? ""),
        phone: String(form.get("phone") ?? ""),
        address: String(form.get("address") ?? ""),
      },
      source: String(form.get("source") ?? ""),
      memo: String(form.get("memo") ?? ""),
    };

    const response = await fetch(
      mode === "create" ? "/api/inquiries" : `/api/inquiries/${inquiryId}`,
      {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(body.error ?? "문의를 저장하지 못했습니다.");
      setFields(body.fields ?? {});
      setPending(false);
      return;
    }

    const savedId = body.inquiry?.id ?? inquiryId;
    if (mode === "create" && files.length > 0 && savedId) {
      const upload = new FormData();
      files.forEach((file) => upload.append("files", file));
      const photoResponse = await fetch(`/api/inquiries/${savedId}/photos`, {
        method: "POST",
        body: upload,
      });
      const photoBody = await photoResponse.json().catch(() => ({}));
      if (!photoResponse.ok) {
        setError(
          photoBody.error ??
            "문의는 저장되었지만 사진을 올리지 못했습니다. 상세 화면에서 다시 첨부해 주세요.",
        );
        setPending(false);
        router.push(`/inquiries/${savedId}`);
        return;
      }
    }

    router.push(`/inquiries/${savedId}`);
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      {error ? <Alert>{error}</Alert> : null}
      <Field label="고객명" error={fields["customer.name"]}>
        <input className={inputClass} name="name" defaultValue={initial?.name} required />
      </Field>
      <Field label="전화번호" error={fields["customer.phone"]}>
        <input className={inputClass} name="phone" defaultValue={initial?.phone} inputMode="tel" required />
      </Field>
      <Field label="작업 주소" error={fields["customer.address"]}>
        <input className={inputClass} name="address" defaultValue={initial?.address} required />
      </Field>
      <Field label="유입 경로" error={fields.source}>
        <select className={inputClass} name="source" defaultValue={initial?.source ?? "카카오톡"}>
          {inquirySources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </select>
      </Field>
      <Field label="문의 메모" error={fields.memo}>
        <textarea className={inputClass} name="memo" rows={4} defaultValue={initial?.memo} />
      </Field>
      {mode === "create" ? (
        <Field label="사진">
          <input className={inputClass} name="photos" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple />
        </Field>
      ) : null}
      <Button disabled={pending} type="submit" className="w-full sm:w-auto">
        {pending ? "저장 중" : "저장"}
      </Button>
    </form>
  );
}
