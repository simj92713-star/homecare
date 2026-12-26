import { redirect } from "next/navigation";
import { AppNav } from "@/components/layout/app-nav";
import { LogoutButton } from "@/components/layout/logout-button";
import { BrandMark } from "@/components/ui/icons";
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
    <div className="min-h-full bg-page">
      <header className="no-print border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <div className="min-w-0">
              <p className="truncate text-sm text-muted">{organization?.name ?? "업체"}</p>
              <p className="truncate text-lg font-bold text-ink">{profile.name}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </header>
      <div className="mx-auto min-h-full max-w-5xl px-4 py-4 pb-32 md:pb-10">
        <AppNav />
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
