import Link from "next/link";
import { OrganizationForm } from "@/components/settings/settings-forms";
import { canManageOrganization } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">설정</h1>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">업체</h2>
        {canManageOrganization(auth.profile.role) ? (
          <OrganizationForm
            name={auth.profile.organizationName}
            businessPhone={auth.profile.businessPhone}
          />
        ) : (
          <p>
            {auth.profile.organizationName} · {auth.profile.businessPhone}
          </p>
        )}
        <p className="mt-3 text-sm text-slate-500">로그인 사용자 {auth.profile.name}</p>
      </section>
      <div className="flex flex-col gap-2">
        <Link className="inline-block text-sky-800" href="/settings/prices">
          단가표 관리
        </Link>
        <Link className="inline-block text-sky-800" href="/settings/billing">
          정기 구독
        </Link>
      </div>
    </div>
  );
}
