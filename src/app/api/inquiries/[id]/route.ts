import { fromSupabaseError, jsonError, zodError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { getInquiry } from "@/lib/data/queries";
import { inquirySchema } from "@/lib/validations/schemas";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const { id } = await context.params;
  try {
    const inquiry = await getInquiry(auth.supabase, id);
    if (!inquiry) return jsonError(404, "대상을 찾을 수 없습니다.");
    return Response.json(inquiry);
  } catch (error) {
    return fromSupabaseError(error as { message?: string; code?: string });
  }
}

export async function PATCH(request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const { id } = await context.params;
  const parsed = inquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { error } = await auth.supabase.rpc("save_inquiry", {
    p_inquiry_id: id,
    p_name: parsed.data.customer.name,
    p_phone: parsed.data.customer.phone,
    p_address: parsed.data.customer.address,
    p_source: parsed.data.source,
    p_memo: parsed.data.memo,
    p_status: parsed.data.status ?? null,
  });
  if (error) return fromSupabaseError(error);

  const inquiry = await getInquiry(auth.supabase, id);
  if (!inquiry) return jsonError(404, "대상을 찾을 수 없습니다.");
  return Response.json({ inquiry });
}
