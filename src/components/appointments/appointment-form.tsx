"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, inputClass } from "@/components/ui/form";
import { toDateTimeLocalValue } from "@/lib/utils/format";
import { appointmentStatusLabels, type Appointment, type AppointmentStatus } from "@/types/domain";

type Member = { id: string; name: string };

export function AppointmentForm({
  inquiryId,
  quoteId,
  members,
  appointment,
  defaultAssigneeId,
}: {
  inquiryId: string;
  quoteId: string;
  members: Member[];
  appointment?: Appointment;
  defaultAssigneeId: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const form = new FormData(event.currentTarget);
        const followUp = String(form.get("followUpAt") ?? "");
        const response = await fetch(
          appointment ? `/api/appointments/${appointment.id}` : "/api/appointments",
          {
            method: appointment ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiryId,
              quoteId,
              assignedUserId: String(form.get("assignedUserId") ?? ""),
              startAt: new Date(String(form.get("startAt") ?? "")).toISOString(),
              endAt: new Date(String(form.get("endAt") ?? "")).toISOString(),
              memo: String(form.get("memo") ?? ""),
              status: appointment ? String(form.get("status") ?? appointment.status) : "confirmed",
              followUpAt: followUp ? new Date(followUp).toISOString() : null,
            }),
          },
        );
        const body = await response.json().catch(() => ({}));
        setPending(false);
        if (!response.ok) {
          setError(body.error ?? "예약을 저장하지 못했습니다.");
          return;
        }
        router.push(`/appointments/${body.appointment.id}`);
        router.refresh();
      }}
    >
      {error ? <Alert>{error}</Alert> : null}
      <Field label="담당자">
        <select
          className={inputClass}
          name="assignedUserId"
          defaultValue={appointment?.assignedUserId ?? defaultAssigneeId}
        >
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="시작">
        <input
          className={inputClass}
          type="datetime-local"
          name="startAt"
          required
          defaultValue={appointment ? toDateTimeLocalValue(appointment.startAt) : ""}
        />
      </Field>
      <Field label="종료">
        <input
          className={inputClass}
          type="datetime-local"
          name="endAt"
          required
          defaultValue={appointment ? toDateTimeLocalValue(appointment.endAt) : ""}
        />
      </Field>
      {appointment ? (
        <Field label="상태">
          <select className={inputClass} name="status" defaultValue={appointment.status}>
            {(Object.keys(appointmentStatusLabels) as AppointmentStatus[]).map((status) => (
              <option key={status} value={status}>
                {appointmentStatusLabels[status]}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <Field label="후속 연락 예정">
        <input
          className={inputClass}
          type="datetime-local"
          name="followUpAt"
          defaultValue={appointment?.followUpAt ? toDateTimeLocalValue(appointment.followUpAt) : ""}
        />
      </Field>
      <Field label="메모">
        <textarea className={inputClass} name="memo" rows={3} defaultValue={appointment?.memo} />
      </Field>
      <Button disabled={pending} type="submit" className="w-full sm:w-auto">
        {pending ? "저장 중" : "예약 저장"}
      </Button>
    </form>
  );
}
