import { fromSupabaseError, jsonError, zodError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { getQuote } from "@/lib/data/queries";
import { quoteSchema } from "@/lib/validations/schemas";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const { id } = await context.params;
  const parsed = quoteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data, error } = await auth.supabase.rpc("save_quote", {
    p_inquiry_id: id,
    p_quote_id: null,
    p_items: parsed.data.items,
    p_extra_amount: parsed.data.extraAmount,
    p_valid_until: parsed.data.validUntil,
    p_memo: parsed.data.memo,
    p_status: null,
  });
  if (error) return fromSupabaseError(error);

  const result = await getQuote(auth.supabase, (data as { id: string }).id);
  if (!result) return jsonError(404, "대상을 찾을 수 없습니다.");
  return Response.json({ quote: result.quote, customer: result.customer }, { status: 201 });
}
