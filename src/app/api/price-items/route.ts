import { fromSupabaseError, jsonError, zodError } from "@/lib/api/http";
import { canManagePriceList } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { listPriceItems } from "@/lib/data/queries";
import { priceItemSchema } from "@/lib/validations/schemas";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  try {
    return Response.json(await listPriceItems(auth.supabase));
  } catch (error) {
    return fromSupabaseError(error as { message?: string; code?: string });
  }
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  if (!canManagePriceList(auth.profile.role)) {
    return jsonError(403, "단가표는 대표만 수정할 수 있습니다.");
  }

  const parsed = priceItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data, error } = await auth.supabase.rpc("upsert_price_item", {
    p_id: null,
    p_name: parsed.data.name,
    p_unit: parsed.data.unit,
    p_base_price: parsed.data.basePrice,
    p_is_active: parsed.data.isActive ?? true,
  });
  if (error) return fromSupabaseError(error);
  return Response.json(data, { status: 201 });
}
