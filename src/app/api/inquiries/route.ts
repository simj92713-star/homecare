import { fromSupabaseError, jsonError, zodError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { getInquiryUsage } from "@/lib/billing/usage";
import { getInquiry, listInquiries } from "@/lib/data/queries";
import { inquirySchema } from "@/lib/validations/schemas";

export async function GET(request: Request) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const url = new URL(request.url);
  try {
    const inquiries = await listInquiries(auth.supabase, {
      status: url.searchParams.get("status") ?? undefined,
      search: url.searchParams.get("search") ?? undefined,
      source: url.searchParams.get("source") ?? undefined,
    });
    return Response.json(inquiries);
  } catch (error) {
    return fromSupabaseError(error as { message?: string; code?: string });
  }
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const parsed = inquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const usage = await getInquiryUsage(auth.supabase);
  if (usage && !usage.canCreate) {
    return jsonError(402, usage.blockMessage ?? "문의 등록 한도를 초과했습니다.");
  }

  const { data, error } = await auth.supabase.rpc("save_inquiry", {
    p_inquiry_id: null,
    p_name: parsed.data.customer.name,
    p_phone: parsed.data.customer.phone,
    p_address: parsed.data.customer.address,
    p_source: parsed.data.source,
    p_memo: parsed.data.memo,
    p_status: null,
  });
  if (error) return fromSupabaseError(error);

  const inquiry = await getInquiry(auth.supabase, (data as { id: string }).id);
  return Response.json({ inquiry }, { status: 201 });
}
