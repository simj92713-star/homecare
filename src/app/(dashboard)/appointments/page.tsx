import Link from "next/link";
import { listAppointments } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils/format";
import { appointmentStatusLabels } from "@/types/domain";

function shiftDate(day: string, days: number) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}

function seoulToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from: fromDay = seoulToday() } = await searchParams;
  const from = new Date(`${fromDay}T00:00:00+09:00`).toISOString();
  const to = new Date(`${shiftDate(fromDay, 14)}T00:00:00+09:00`).toISOString();
  const appointments = await listAppointments(await createServerSupabase(), { from, to });
  const groups = new Map<string, typeof appointments>();
  for (const appointment of appointments) {
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(appointment.startAt));
    groups.set(day, [...(groups.get(day) ?? []), appointment]);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">예약</h1>
        <div className="flex gap-3 text-sm">
          <Link href="/appointments/history">예약 조회</Link>
          <Link href={`/appointments?from=${shiftDate(fromDay, -14)}`}>이전</Link>
          <Link href={`/appointments?from=${shiftDate(fromDay, 14)}`}>다음</Link>
        </div>
      </div>
      {appointments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          이 기간의 예약이 없습니다. 수락된 견적에서 예약을 등록해 주세요.
        </p>
      ) : (
        [...groups.entries()].map(([day, items]) => (
          <section key={day} className="space-y-2">
            <h2 className="text-sm font-medium text-slate-500">{day}</h2>
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <Link href={`/appointments/${item.id}`}>
                    <p className="font-medium">
                      {formatDateTime(item.startAt)} · {item.customerName}
                    </p>
                    <p className="text-sm text-slate-600">
                      {item.address} · 담당 {item.assignedUserName} · 등록 {item.createdByName} ·{" "}
                      {appointmentStatusLabels[item.status]}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
