import { PrimaryLink } from "@/components/ui/page";
import { usageSummary, type InquiryUsage } from "@/lib/billing/usage";

export function UsageBanner({ usage }: { usage: InquiryUsage | null }) {
  if (!usage) return null;

  return (
    <section className="rounded-2xl border border-line bg-white px-5 py-4">
      <p className="text-base font-semibold text-ink">{usageSummary(usage)}</p>
      {usage.canCreate ? (
        <p className="mt-1 text-base text-muted">
          {usage.planId === "free"
            ? "무료로는 새 문의를 3건까지 등록할 수 있습니다. 견적과 예약은 추가로 세지 않습니다."
            : usage.planId === "pro"
              ? "PRO는 매월 새 문의 10건까지 등록할 수 있습니다."
              : "무제한 요금제는 문의 등록 제한이 없습니다."}
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="text-base text-ink">{usage.blockMessage}</p>
          <p className="text-base text-muted">이미 저장한 문의, 견적, 예약은 계속 볼 수 있습니다.</p>
          <PrimaryLink href="/settings/billing">요금제 보기</PrimaryLink>
        </div>
      )}
    </section>
  );
}
