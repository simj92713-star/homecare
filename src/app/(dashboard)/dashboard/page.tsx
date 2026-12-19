import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { getDashboard } from "@/lib/data/queries";
import { formatDateTime } from "@/lib/utils/format";
import { appointmentStatusLabels, quoteStatusLabels, type QuoteStatus } from "@/types/domain";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const summary = await getDashboard(supabase);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">오늘 업무</h1>
      <section className="grid gap-3 sm:grid-cols-3">
        {(Object.keys(quoteStatusLabels) as QuoteStatus[]).map((status) => (
          <div key={status} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{quoteStatusLabels[status]}</p>
            <p className="text-2xl font-semibold">{summary.quoteCounts[status] ?? 0}</p>
          </div>
        ))}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">처리 대기 문의 {summary.pendingInquiries.count}</h2>
          <Link className="text-sm text-sky-800" href="/inquiries">
            전체
          </Link>
        </div>
        {summary.pendingInquiries.items.length === 0 ? (
          <p className="text-sm text-slate-500">처리 대기 중인 문의가 없습니다.</p>
        ) : (
          <ul className="space-y-2">
            {summary.pendingInquiries.items.map((item) => (
              <li key={item.id}>
                <Link href={`/inquiries/${item.id}`}>
                  {item.customerName} · {item.phone}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">오늘 예약</h2>
        {summary.todayAppointments.length === 0 ? (
          <p className="text-sm text-slate-500">오늘 예약이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {summary.todayAppointments.map((item) => (
              <li key={item.id}>
                <Link href={`/appointments/${item.id}`}>
                  {formatDateTime(item.startAt)} · {item.customerName} · {item.address}
                  <span className="ml-2 text-sm text-slate-500">
                    {appointmentStatusLabels[item.status]} · {item.assignedUserName}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">후속 연락</h2>
        {summary.followUps.length === 0 ? (
          <p className="text-sm text-slate-500">오늘까지 연락할 대상이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {summary.followUps.map((item) => (
              <li key={item.id}>
                <Link href={`/appointments/${item.id}`}>
                  {formatDateTime(item.followUpAt)} · {item.customerName} · {item.phone}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
