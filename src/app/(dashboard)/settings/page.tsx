import { OrganizationForm } from "@/components/settings/settings-forms";
import { CardIcon, PriceIcon } from "@/components/ui/icons";
import { Card, MenuLink, PageHeader } from "@/components/ui/page";
import { canManageOrganization } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");

  return (
    <div className="space-y-5">
      <PageHeader title="설정" description="업체 정보와 자주 쓰는 관리 메뉴입니다." />
      <Card>
        <h2 className="mb-4 text-xl font-bold">업체</h2>
        {canManageOrganization(auth.profile.role) ? (
          <OrganizationForm
            name={auth.profile.organizationName}
            businessPhone={auth.profile.businessPhone}
          />
        ) : (
          <p className="text-lg">
            {auth.profile.organizationName} · {auth.profile.businessPhone}
          </p>
        )}
        <p className="mt-4 text-base text-muted">로그인 사용자 {auth.profile.name}</p>
      </Card>
      <div className="space-y-3">
        <MenuLink
          href="/settings/prices"
          icon={<PriceIcon className="h-5 w-5" />}
          title="단가표 관리"
          description="견적에 쓰는 작업 항목과 가격을 관리합니다."
        />
        <MenuLink
          href="/settings/billing"
          icon={<CardIcon className="h-5 w-5" />}
          title="정기 구독"
          description="무료 3건, PRO 월 10건, 무제한 요금제를 확인합니다."
        />
      </div>
    </div>
  );
}
