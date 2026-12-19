import { fromSupabaseError, jsonError, zodError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { listAppointments } from "@/lib/data/queries";
import { appointmentSchema } from "@/lib/validations/schemas";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const { id } = await context.params;
  const existing = (await listAppointments(auth.supabase, {})).find((item) => item.id === id);
  if (!existing) return jsonError(404, "대상을 찾을 수 없습니다.");

  const parsed = appointmentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { error } = await auth.supabase.rpc("save_appointment", {
    p_appointment_id: id,
    p_inquiry_id: existing.inquiryId,
    p_quote_id: existing.quoteId,
    p_assigned_user_id: parsed.data.assignedUserId,
    p_start: parsed.data.startAt,
    p_end: parsed.data.endAt,
    p_memo: parsed.data.memo,
    p_status: parsed.data.status ?? existing.status,
    p_follow_up: parsed.data.followUpAt ?? null,
  });
  if (error) return fromSupabaseError(error);

  const appointment = (await listAppointments(auth.supabase, {})).find((item) => item.id === id);
  return Response.json({ appointment });
}
