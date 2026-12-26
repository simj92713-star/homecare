import { CalendarIcon } from "@/components/ui/icons";
import { EmptyState, ListCard, PageHeader, SecondaryLink, StatusBadge } from "@/components/ui/page";
import { listAppointments } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import { appointmentStatusLabels, type AppointmentStatus } from "@/types/domain";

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

const appointmentTones: Record<AppointmentStatus, "neutral" | "brand" | "warn" | "danger"> = {
  confirmed: "brand",
  completed: "neutral",
  cancelled: "danger",
};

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
    <div className="space-y-5">
      <PageHeader
        title="예약"
        description={`${formatDate(fromDay)}부터 2주 동안의 예약을 봅니다.`}
        action={
          <SecondaryLink href="/appointments/history">
            <CalendarIcon className="h-5 w-5" />
            예약 조회
          </SecondaryLink>
        }
      />
      <div className="grid grid-cols-2 gap-2">
        <SecondaryLink href={`/appointments?from=${shiftDate(fromDay, -14)}`}>이전 2주</SecondaryLink>
        <SecondaryLink href={`/appointments?from=${shiftDate(fromDay, 14)}`}>다음 2주</SecondaryLink>
      </div>
      {appointments.length === 0 ? (
        <EmptyState>이 기간의 예약이 없습니다. 수락된 견적에서 예약을 등록해 주세요.</EmptyState>
      ) : (
        [...groups.entries()].map(([day, items]) => (
          <section key={day} className="space-y-3">
            <h2 className="text-lg font-bold text-ink">{formatDate(day)}</h2>
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.id}>
                  <ListCard href={`/appointments/${item.id}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-semibold">
                        {item.customerName} · {formatDateTime(item.startAt)}
                      </p>
                      <StatusBadge tone={appointmentTones[item.status]}>
                        {appointmentStatusLabels[item.status]}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-base text-muted">{item.address}</p>
                    <p className="text-sm text-muted">
                      담당 {item.assignedUserName} · 등록 {item.createdByName}
                    </p>
                  </ListCard>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
