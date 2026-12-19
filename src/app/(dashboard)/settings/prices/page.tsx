import { PriceManager } from "@/components/settings/settings-forms";
import { canManagePriceList } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { listPriceItems } from "@/lib/data/queries";
import { redirect } from "next/navigation";

export default async function PricesPage() {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");
  const items = await listPriceItems(auth.supabase);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">단가표</h1>
      <PriceManager items={items} canEdit={canManagePriceList(auth.profile.role)} />
    </div>
  );
}
