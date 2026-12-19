import { InquiryForm } from "@/components/inquiries/inquiry-form";

export default function NewInquiryPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">문의 등록</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <InquiryForm mode="create" />
      </div>
    </div>
  );
}
