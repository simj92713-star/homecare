import { redirect } from "next/navigation";
import { AppNav } from "@/components/layout/app-nav";
import { LogoutButton } from "@/components/layout/logout-button";
import { createServerSupabase, hasSupabaseEnv } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!hasSupabaseEnv()) {
    redirect("/login");
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("name, organizations(name)")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) redirect("/login");

  const organization = Array.isArray(profile.organizations)
    ? profile.organizations[0]
    : profile.organizations;

  return (
    <div className="mx-auto min-h-full max-w-5xl px-4 py-4 pb-24 md:pb-8">
      <header className="no-print mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{organization?.name ?? "업체"}</p>
          <p className="font-medium">{profile.name}</p>
        </div>
        <LogoutButton />
      </header>
      <AppNav />
      <div className="mt-4">{children}</div>
    </div>
  );
}
