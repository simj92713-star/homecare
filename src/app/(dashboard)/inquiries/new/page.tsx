import { InquiryForm } from "@/components/inquiries/inquiry-form";
import { Card, PageHeader } from "@/components/ui/page";

export default function NewInquiryPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="문의 등록" description="고객 정보와 작업 주소를 입력해 주세요." />
      <Card>
        <InquiryForm mode="create" />
      </Card>
    </div>
  );
}
