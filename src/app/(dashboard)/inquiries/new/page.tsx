import { UsageBanner } from "@/components/billing/usage-banner";
import { InquiryForm } from "@/components/inquiries/inquiry-form";
import { Card, PageHeader } from "@/components/ui/page";
import { getInquiryUsage } from "@/lib/billing/usage";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function NewInquiryPage() {
  const supabase = await createServerSupabase();
  const usage = await getInquiryUsage(supabase);

  return (
    <div className="space-y-5">
      <PageHeader title="문의 등록" description="고객 정보와 작업 주소를 입력해 주세요." />
      <UsageBanner usage={usage} />
      {usage && !usage.canCreate ? null : (
        <Card>
          <InquiryForm mode="create" />
        </Card>
      )}
    </div>
  );
}
