import { UsageBanner } from "@/components/billing/usage-banner";
import { PlusIcon, SearchIcon } from "@/components/ui/icons";
import { EmptyState, ListCard, PageHeader, PrimaryLink, StatusBadge } from "@/components/ui/page";
import { SubmitButton } from "@/components/ui/submit-button";
import { getInquiryUsage } from "@/lib/billing/usage";
import { listInquiries } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils/format";
import { inquiryStatusLabels, type InquiryStatus } from "@/types/domain";

const inquiryTones: Record<InquiryStatus, "neutral" | "brand" | "warn" | "danger"> = {
  new: "warn",
  quoted: "brand",
  scheduled: "brand",
  done: "neutral",
  cancelled: "danger",
};

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search = "" } = await searchParams;
  const supabase = await createServerSupabase();
  const [inquiries, usage] = await Promise.all([
    listInquiries(supabase, { search }),
    getInquiryUsage(supabase),
  ]);
  const canCreate = usage?.canCreate ?? true;

  return (
    <div className="space-y-5">
      <PageHeader
        title="문의"
        description="고객 문의를 찾고, 새 문의를 등록합니다."
        action={
          canCreate ? (
            <PrimaryLink href="/inquiries/new">
              <PlusIcon className="h-5 w-5" />
              새 문의
            </PrimaryLink>
          ) : (
            <PrimaryLink href="/settings/billing">요금제 보기</PrimaryLink>
          )
        }
      />
      <UsageBanner usage={usage} />
      <form className="flex flex-col gap-2 sm:flex-row">
        <label className="relative block flex-1">
          <span className="sr-only">고객명 또는 전화번호</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            className="min-h-12 w-full rounded-xl border border-line bg-white py-3 pr-4 pl-12 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            name="search"
            defaultValue={search}
            placeholder="고객명 또는 전화번호"
          />
        </label>
        <SubmitButton variant="secondary" pendingLabel="검색 중">
          검색
        </SubmitButton>
      </form>
      {inquiries.length === 0 ? (
        <EmptyState>
          {canCreate
            ? "표시할 문의가 없습니다. 새 문의를 등록해 주세요."
            : "표시할 문의가 없습니다."}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((inquiry) => (
            <li key={inquiry.id}>
              <ListCard href={`/inquiries/${inquiry.id}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-semibold">{inquiry.customerName}</p>
                  <StatusBadge tone={inquiryTones[inquiry.status]}>
                    {inquiryStatusLabels[inquiry.status]}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-base text-muted">{inquiry.phone}</p>
                <p className="text-base text-muted">{inquiry.address}</p>
                <p className="mt-1 text-sm text-muted">
                  {inquiry.source} · {formatDateTime(inquiry.createdAt)}
                </p>
              </ListCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
