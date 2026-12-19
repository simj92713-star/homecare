import { jsonError } from "@/lib/api/http";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/domain";

function asObject<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export async function requireUser() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: jsonError(401, "로그인이 필요합니다.") };
  }

  const { data, error } = await supabase
    .from("users")
    .select("id, organization_id, name, role, organizations(name, business_phone)")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    return { error: jsonError(403, "업체 프로필을 찾을 수 없습니다.") };
  }

  const organization = asObject(
    data.organizations as
      | { name: string; business_phone: string }
      | { name: string; business_phone: string }[]
      | null,
  );

  const profile: Profile = {
    id: data.id,
    organizationId: data.organization_id,
    name: data.name,
    role: data.role as UserRole,
    organizationName: organization?.name ?? "",
    businessPhone: organization?.business_phone ?? "",
  };

  return { supabase, user, profile };
}
