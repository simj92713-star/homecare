import { fromSupabaseError, jsonError, zodError } from "@/lib/api/http";
import { canManagePriceList } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { priceItemSchema } from "@/lib/validations/schemas";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  if (!canManagePriceList(auth.profile.role)) {
    return jsonError(403, "단가표는 대표만 수정할 수 있습니다.");
  }
  const { id } = await context.params;
  const parsed = priceItemSchema.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data: existing, error: readError } = await auth.supabase
    .from("price_items")
    .select("name, unit, base_price, is_active")
    .eq("id", id)
    .maybeSingle();
  if (readError) return fromSupabaseError(readError);
  if (!existing) return jsonError(404, "대상을 찾을 수 없습니다.");

  const { data, error } = await auth.supabase.rpc("upsert_price_item", {
    p_id: id,
    p_name: parsed.data.name ?? existing.name,
    p_unit: parsed.data.unit ?? existing.unit,
    p_base_price: parsed.data.basePrice ?? existing.base_price,
    p_is_active: parsed.data.isActive ?? existing.is_active,
  });
  if (error) return fromSupabaseError(error);
  return Response.json(data);
}

export async function DELETE(_request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  if (!canManagePriceList(auth.profile.role)) {
    return jsonError(403, "단가표는 대표만 삭제할 수 있습니다.");
  }
  const { id } = await context.params;
  const { data, error } = await auth.supabase.rpc("delete_price_item", { p_id: id });
  if (error) return fromSupabaseError(error);
  return Response.json(data);
}
