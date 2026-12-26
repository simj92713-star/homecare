import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/inquiries/inquiry-form";
import { Card, PageHeader } from "@/components/ui/page";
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
    <div className="space-y-5">
      <PageHeader title="문의 수정" description={`${inquiry.customerName} 고객 정보를 수정합니다.`} />
      <Card>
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
      </Card>
    </div>
  );
}
