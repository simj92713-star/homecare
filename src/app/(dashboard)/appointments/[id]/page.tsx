import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { MapPinIcon } from "@/components/ui/icons";
import { Card, PageHeader, StatusBadge } from "@/components/ui/page";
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
    <div className="space-y-5">
      <PageHeader title={appointment.customerName} />
      <Card>
        <StatusBadge tone={appointment.status === "cancelled" ? "danger" : "brand"}>
          {appointmentStatusLabels[appointment.status]}
        </StatusBadge>
        <p className="mt-3 flex items-start gap-2 text-base text-muted">
          <MapPinIcon className="mt-1 h-5 w-5 shrink-0 text-brand" />
          {appointment.address}
        </p>
      </Card>
      <Card>
        <AppointmentForm
          inquiryId={appointment.inquiryId}
          quoteId={appointment.quoteId}
          members={members}
          appointment={appointment}
          defaultAssigneeId={appointment.assignedUserId}
        />
      </Card>
    </div>
  );
}
