import { fromSupabaseError, jsonError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { getQuote } from "@/lib/data/queries";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const { id } = await context.params;
  try {
    const result = await getQuote(auth.supabase, id);
    if (!result) return jsonError(404, "대상을 찾을 수 없습니다.");
    return Response.json({
      organization: {
        name: auth.profile.organizationName,
        businessPhone: auth.profile.businessPhone,
      },
      customer: result.customer,
      quote: result.quote,
    });
  } catch (error) {
    return fromSupabaseError(error as { message?: string; code?: string });
  }
}
