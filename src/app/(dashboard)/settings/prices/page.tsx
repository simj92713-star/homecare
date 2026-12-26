import { PriceManager } from "@/components/settings/settings-forms";
import { PageHeader } from "@/components/ui/page";
import { canManagePriceList } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { listPriceItems } from "@/lib/data/queries";
import { redirect } from "next/navigation";

export default async function PricesPage() {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");
  const items = await listPriceItems(auth.supabase);

  return (
    <div className="space-y-5">
      <PageHeader title="단가표" description="견적 작성에 사용할 작업 항목입니다." />
      <PriceManager items={items} canEdit={canManagePriceList(auth.profile.role)} />
    </div>
  );
}
