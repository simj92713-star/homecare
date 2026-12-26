import { cache } from "react";
import { jsonError } from "@/lib/api/http";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/domain";

function asObject<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

type AuthUser = {
  id: string;
  email?: string;
};

type AuthSuccess = {
  supabase: Awaited<ReturnType<typeof createServerSupabase>>;
  user: AuthUser;
  profile: Profile;
};

type AuthFailure = {
  reason: "unauthenticated" | "no-profile";
};

export const getAuth = cache(async (): Promise<AuthSuccess | AuthFailure> => {
  const supabase = await createServerSupabase();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return { reason: "unauthenticated" };
  }

  const { data, error } = await supabase
    .from("users")
    .select("id, organization_id, name, role, organizations(name, business_phone)")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return { reason: "no-profile" };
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

  return {
    supabase,
    user: {
      id: userId,
      email: claimsData.claims.email,
    },
    profile,
  };
});

export async function requireUser() {
  const auth = await getAuth();

  if ("reason" in auth) {
    return {
      error: jsonError(
        auth.reason === "unauthenticated" ? 401 : 403,
        auth.reason === "unauthenticated"
          ? "로그인이 필요합니다."
          : "업체 프로필을 찾을 수 없습니다.",
      ),
    };
  }

  const { supabase, user, profile } = auth;
  return { supabase, user, profile };
}
