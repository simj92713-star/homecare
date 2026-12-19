import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { listAppointments, listMembers } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { appointmentStatusLabels } from "@/types/domain";

export default async function AppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const appointment = (await listAppointments(supabase, {})).find((item) => item.id === id);
  if (!appointment) notFound();
  const members = await listMembers(supabase);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{appointment.customerName}</h1>
        <p className="text-sm text-slate-600">
          {appointment.address} · {appointmentStatusLabels[appointment.status]}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <AppointmentForm
          inquiryId={appointment.inquiryId}
          quoteId={appointment.quoteId}
          members={members}
          appointment={appointment}
          defaultAssigneeId={appointment.assignedUserId}
        />
      </div>
    </div>
  );
}
