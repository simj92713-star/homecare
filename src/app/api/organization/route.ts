import { fromSupabaseError, zodError } from "@/lib/api/http";
import { canManageOrganization } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { organizationSchema } from "@/lib/validations/schemas";
import { jsonError } from "@/lib/api/http";

export async function PATCH(request: Request) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  if (!canManageOrganization(auth.profile.role)) {
    return jsonError(403, "업체 정보는 대표만 수정할 수 있습니다.");
  }

  const parsed = organizationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);

  const { data, error } = await auth.supabase.rpc("update_organization", {
    p_name: parsed.data.name,
    p_phone: parsed.data.businessPhone,
  });
  if (error) return fromSupabaseError(error);
  return Response.json(data);
}
