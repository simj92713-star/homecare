import { Field, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { Card, EmptyState, ListCard, PageHeader, SecondaryLink } from "@/components/ui/page";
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
  const [members, lookup] = await Promise.all([
    listMembers(supabase),
    listAppointmentLookup(supabase, {
      userId: userId || undefined,
      fromDate,
      toDate,
      search,
    }),
  ]);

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
    <div className="space-y-5">
      <PageHeader
        title="예약 조회"
        description="회원과 날짜로 어떤 예약이 있었는지 찾아봅니다."
        action={<SecondaryLink href="/appointments">예약 목록</SecondaryLink>}
      />

      <form className="grid gap-4 rounded-2xl border border-line bg-white p-5 md:grid-cols-2">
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
          <SubmitButton pendingLabel="조회 중" className="w-full sm:w-auto">
            조회
          </SubmitButton>
        </div>
      </form>

      {lookup.source === "appointments" ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-base text-amber-900">
          지금은 예약 목록 기준으로 조회합니다. 회원별 등록 기록을 쓰려면 Supabase에
          appointment_events 테이블과 appointments.created_by, appointments.appointment_date
          컬럼을 적용해 주세요.
        </p>
      ) : null}

      {lookup.items.length === 0 ? (
        <EmptyState>조건에 맞는 예약이 없습니다. 회원이나 날짜를 바꿔 다시 조회해 주세요.</EmptyState>
      ) : (
        <>
          <Card>
            <h2 className="mb-3 text-lg font-bold">회원별 건수</h2>
            <ul className="grid gap-2 md:grid-cols-2">
              {[...memberCounts.entries()].map(([id, item]) => (
                <li key={id} className="flex items-center justify-between rounded-xl bg-page px-4 py-3 text-base">
                  <span>{item.name}</span>
                  <span className="font-bold">{item.count}건</span>
                </li>
              ))}
            </ul>
          </Card>
          {[...groups.entries()].map(([day, items]) => (
            <section key={day} className="space-y-3">
              <h2 className="text-lg font-bold">{formatDate(day)}</h2>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.id}>
                    <ListCard href={`/appointments/${item.appointmentId}`}>
                      <p className="text-lg font-semibold">
                        {item.userName} · {item.actionLabel}
                      </p>
                      <p className="text-base text-muted">
                        {item.customerName} · {item.phone} · 담당 {item.assignedUserName}
                      </p>
                      <p className="text-base text-muted">
                        {item.address} · {formatDateTime(item.startAt)}
                      </p>
                      <p className="text-sm text-muted">
                        {lookup.source === "history"
                          ? `기록 시각 ${formatDateTime(item.occurredAt)}`
                          : item.statusLabel}
                      </p>
                    </ListCard>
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
