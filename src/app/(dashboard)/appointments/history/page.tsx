import Link from "next/link";
import { Button, Field, inputClass } from "@/components/ui/form";
import { listAppointmentLookup, listMembers } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDate, formatDateTime, seoulDateInputValue } from "@/lib/utils/format";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AppointmentLookupPage({
  searchParams,
}: {
  searchParams: Promise<{
    member?: string | string[];
    from?: string | string[];
    to?: string | string[];
    search?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const member = firstValue(params.member);
  const search = firstValue(params.search).trim();
  let fromDate = datePattern.test(firstValue(params.from))
    ? firstValue(params.from)
    : seoulDateInputValue(-30);
  let toDate = datePattern.test(firstValue(params.to))
    ? firstValue(params.to)
    : seoulDateInputValue(30);
  if (fromDate > toDate) {
    [fromDate, toDate] = [toDate, fromDate];
  }
  const userId = uuidPattern.test(member) ? member : "";

  const supabase = await createServerSupabase();
  const members = await listMembers(supabase);
  const lookup = await listAppointmentLookup(supabase, {
    userId: userId || undefined,
    fromDate,
    toDate,
    search,
  });

  const groups = new Map<string, typeof lookup.items>();
  for (const item of lookup.items) {
    groups.set(item.appointmentDate, [...(groups.get(item.appointmentDate) ?? []), item]);
  }

  const memberCounts = new Map<string, { name: string; count: number }>();
  for (const item of lookup.items) {
    const current = memberCounts.get(item.userId) ?? { name: item.userName || "회원", count: 0 };
    memberCounts.set(item.userId, { name: current.name, count: current.count + 1 });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">예약 조회</h1>
          <p className="mt-1 text-sm text-slate-600">
            회원과 날짜로 어떤 예약이 있었는지 찾아봅니다.
          </p>
        </div>
        <Link href="/appointments" className="text-sm text-sky-800">
          예약 목록
        </Link>
      </div>

      <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2">
        <Field label="회원">
          <select className={inputClass} name="member" defaultValue={userId}>
            <option value="">전체 회원</option>
            {members.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="고객명, 전화번호, 주소">
          <input
            className={inputClass}
            name="search"
            defaultValue={search}
            placeholder="고객명, 전화번호, 주소"
          />
        </Field>
        <Field label="시작일">
          <input className={inputClass} type="date" name="from" defaultValue={fromDate} />
        </Field>
        <Field label="종료일">
          <input className={inputClass} type="date" name="to" defaultValue={toDate} />
        </Field>
        <div className="md:col-span-2">
          <Button type="submit">조회</Button>
        </div>
      </form>

      {lookup.source === "appointments" ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          지금은 예약 목록 기준으로 조회합니다. 회원별 등록 기록을 쓰려면 Supabase에
          appointment_events 테이블과 appointments.created_by, appointments.appointment_date
          컬럼을 적용해 주세요.
        </p>
      ) : null}

      {lookup.items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          조건에 맞는 예약이 없습니다. 회원이나 날짜를 바꿔 다시 조회해 주세요.
        </p>
      ) : (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-medium text-slate-500">회원별 건수</h2>
            <ul className="grid gap-2 md:grid-cols-2">
              {[...memberCounts.entries()].map(([id, item]) => (
                <li key={id} className="flex items-center justify-between text-sm">
                  <span>{item.name}</span>
                  <span className="font-medium">{item.count}건</span>
                </li>
              ))}
            </ul>
          </section>
          {[...groups.entries()].map(([day, items]) => (
            <section key={day} className="space-y-2">
              <h2 className="text-sm font-medium text-slate-500">{formatDate(day)}</h2>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                    <Link href={`/appointments/${item.appointmentId}`}>
                      <p className="font-medium">
                        {item.userName} · {item.actionLabel}
                      </p>
                      <p className="text-sm text-slate-600">
                        {item.customerName} · {item.phone} · 담당 {item.assignedUserName}
                      </p>
                      <p className="text-sm text-slate-600">
                        {item.address} · {formatDateTime(item.startAt)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {lookup.source === "history"
                          ? `기록 시각 ${formatDateTime(item.occurredAt)}`
                          : item.statusLabel}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
