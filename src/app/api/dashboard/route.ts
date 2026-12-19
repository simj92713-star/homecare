import { fromSupabaseError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import { getDashboard } from "@/lib/data/queries";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  try {
    return Response.json(await getDashboard(auth.supabase));
  } catch (error) {
    return fromSupabaseError(error as { message?: string; code?: string });
  }
}
