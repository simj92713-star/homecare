import { fromSupabaseError, zodError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { listAppointments } from "@/lib/data/queries";
import { appointmentSchema } from "@/lib/validations/schemas";

export async function GET(request: Request) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const url = new URL(request.url);
  try {
    const appointments = await listAppointments(auth.supabase, {
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      assignedUserId: url.searchParams.get("assignedUserId") ?? undefined,
    });
    return Response.json(appointments);
  } catch (error) {
    return fromSupabaseError(error as { message?: string; code?: string });
  }
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const parsed = appointmentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data, error } = await auth.supabase.rpc("save_appointment", {
    p_appointment_id: null,
    p_inquiry_id: parsed.data.inquiryId,
    p_quote_id: parsed.data.quoteId,
    p_assigned_user_id: parsed.data.assignedUserId,
    p_start: parsed.data.startAt,
    p_end: parsed.data.endAt,
    p_memo: parsed.data.memo,
    p_status: parsed.data.status ?? "confirmed",
    p_follow_up: parsed.data.followUpAt ?? null,
  });
  if (error) return fromSupabaseError(error);

  const appointments = await listAppointments(auth.supabase, {});
  const appointment = appointments.find((item) => item.id === (data as { id: string }).id);
  return Response.json({ appointment, overlapWarning: false }, { status: 201 });
}
