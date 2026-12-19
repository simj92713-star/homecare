import { jsonError, fromSupabaseError } from "@/lib/api/http";
import { canManageOrganization } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { cancelCurrentSubscription } from "@/lib/billing/subscription";

export async function POST() {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  if (!canManageOrganization(auth.profile.role)) {
    return jsonError(403, "구독 해지는 대표만 할 수 있습니다.");
  }

  const result = await cancelCurrentSubscription(auth.supabase);
  if ("error" in result) {
    return fromSupabaseError({ message: result.error });
  }
  return Response.json(result.subscription);
}
