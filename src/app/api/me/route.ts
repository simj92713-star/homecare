import { requireUser } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  return Response.json({
    id: auth.profile.id,
    name: auth.profile.name,
    role: auth.profile.role,
    organizationId: auth.profile.organizationId,
    organizationName: auth.profile.organizationName,
    businessPhone: auth.profile.businessPhone,
  });
}
