import { CalendarIcon, InboxIcon, PhoneIcon } from "@/components/ui/icons";
import { Card, ListCard, PageHeader, TextLink } from "@/components/ui/page";
import { createServerSupabase } from "@/lib/supabase/server";
import { getDashboard } from "@/lib/data/queries";
import { formatDateTime } from "@/lib/utils/format";
import { appointmentStatusLabels, quoteStatusLabels, type QuoteStatus } from "@/types/domain";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const summary = await getDashboard(supabase);

  return (
    <div className="space-y-5">
      <PageHeader title="오늘 업무" description="처리할 문의, 오늘 예약, 연락할 고객을 한눈에 확인하세요." />
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {(Object.keys(quoteStatusLabels) as QuoteStatus[]).map((status) => (
          <Card key={status} className="p-4">
            <p className="text-base font-medium text-muted">{quoteStatusLabels[status]} 견적</p>
            <p className="mt-2 text-4xl font-bold text-ink">{summary.quoteCounts[status] ?? 0}</p>
          </Card>
        ))}
      </section>
      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <InboxIcon className="h-5 w-5 text-brand" />
            처리 대기 문의 {summary.pendingInquiries.count}
          </h2>
          <TextLink href="/inquiries">전체 보기</TextLink>
        </div>
        {summary.pendingInquiries.items.length === 0 ? (
          <p className="text-base text-muted">처리 대기 중인 문의가 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {summary.pendingInquiries.items.map((item) => (
              <li key={item.id}>
                <ListCard href={`/inquiries/${item.id}`}>
                  <p className="text-lg font-semibold">{item.customerName}</p>
                  <p className="text-base text-muted">{item.phone}</p>
                </ListCard>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <CalendarIcon className="h-5 w-5 text-brand" />
          오늘 예약
        </h2>
        {summary.todayAppointments.length === 0 ? (
          <p className="text-base text-muted">오늘 예약이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {summary.todayAppointments.map((item) => (
              <li key={item.id}>
                <ListCard href={`/appointments/${item.id}`}>
                  <p className="text-lg font-semibold">
                    {item.customerName} · {formatDateTime(item.startAt)}
                  </p>
                  <p className="text-base text-muted">{item.address}</p>
                  <p className="mt-1 text-sm text-muted">
                    {appointmentStatusLabels[item.status]} · {item.assignedUserName}
                  </p>
                </ListCard>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <PhoneIcon className="h-5 w-5 text-brand" />
          후속 연락
        </h2>
        {summary.followUps.length === 0 ? (
          <p className="text-base text-muted">오늘까지 연락할 대상이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {summary.followUps.map((item) => (
              <li key={item.id}>
                <ListCard href={`/appointments/${item.id}`}>
                  <p className="text-lg font-semibold">{item.customerName}</p>
                  <p className="text-base text-muted">
                    {formatDateTime(item.followUpAt)} · {item.phone}
                  </p>
                </ListCard>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
