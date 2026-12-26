"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui/form";
import { MAX_PHOTOS_PER_INQUIRY, photoRejectionReason } from "@/lib/uploads/photos";

export function PhotoUploader({
  inquiryId,
  currentCount,
}: {
  inquiryId: string;
  currentCount: number;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const remaining = MAX_PHOTOS_PER_INQUIRY - currentCount;

  if (remaining <= 0) {
    return <p className="text-base text-muted">사진은 문의당 10장까지 첨부할 수 있습니다.</p>;
  }

  return (
    <form
      className="space-y-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        const form = new FormData(event.currentTarget);
        const files = form
          .getAll("files")
          .filter((entry): entry is File => entry instanceof File && entry.size > 0);
        if (files.length === 0) return;
        if (files.length > remaining) {
          setError(`사진은 ${remaining}장 더 첨부할 수 있습니다.`);
          return;
        }
        for (const file of files) {
          const reason = photoRejectionReason(file);
          if (reason) {
            setError(reason);
            return;
          }
        }
        setPending(true);
        const upload = new FormData();
        files.forEach((file) => upload.append("files", file));
        const response = await fetch(`/api/inquiries/${inquiryId}/photos`, {
          method: "POST",
          body: upload,
        });
        const body = await response.json().catch(() => ({}));
        setPending(false);
        if (!response.ok) {
          setError(body.error ?? "사진을 올리지 못했습니다.");
          return;
        }
        event.currentTarget.reset();
        router.refresh();
      }}
    >
      {error ? <Alert>{error}</Alert> : null}
      <input
        name="files"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        multiple
        className="block w-full text-base"
      />
      <Button disabled={pending} type="submit" variant="secondary">
        {pending ? "업로드 중" : "사진 추가"}
      </Button>
    </form>
  );
}
