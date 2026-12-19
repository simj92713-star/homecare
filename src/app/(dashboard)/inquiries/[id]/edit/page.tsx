import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/inquiries/inquiry-form";
import { getInquiry } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function EditInquiryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const inquiry = await getInquiry(await createServerSupabase(), id);
  if (!inquiry) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">문의 수정</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <InquiryForm
          mode="edit"
          inquiryId={inquiry.id}
          initial={{
            name: inquiry.customerName,
            phone: inquiry.phone,
            address: inquiry.address,
            source: inquiry.source,
            memo: inquiry.memo,
          }}
        />
      </div>
    </div>
  );
}
