import { redirect } from "next/navigation";
import { AppNav } from "@/components/layout/app-nav";
import { LogoutButton } from "@/components/layout/logout-button";
import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark } from "@/components/ui/icons";
import { getAuth } from "@/lib/auth/session";
import { hasSupabaseEnv } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!hasSupabaseEnv()) {
    redirect("/login");
  }

  const auth = await getAuth();
  if ("reason" in auth) redirect("/login");

  return (
    <div className="min-h-full bg-page">
      <header className="no-print border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <div className="min-w-0">
              <p className="truncate text-sm text-muted">{auth.profile.organizationName || "업체"}</p>
              <p className="truncate text-lg font-bold text-ink">{auth.profile.name}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </header>
      <div className="mx-auto min-h-full max-w-5xl px-4 py-4 pb-32 md:pb-10">
        <AppNav />
        <div className="mt-5">{children}</div>
        <SiteFooter />
      </div>
    </div>
  );
}
