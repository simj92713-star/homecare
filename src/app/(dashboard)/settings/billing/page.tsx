import { redirect } from "next/navigation";
import { SubscriptionPlans } from "@/components/billing/subscription-plans";
import { canManageOrganization } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { renewSubscriptionIfDue } from "@/lib/billing/subscription";
import { tossCustomerKey } from "@/lib/billing/toss";
import { getInquiryUsage } from "@/lib/billing/usage";

export default async function BillingPage() {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");

  const subscription = await renewSubscriptionIfDue(auth.supabase, {
    name: auth.profile.name,
    email: auth.user.email,
  });
  const usage = await getInquiryUsage(auth.supabase);

  return (
    <SubscriptionPlans
      canSubscribe={canManageOrganization(auth.profile.role)}
      customerKey={tossCustomerKey(auth.profile.organizationId)}
      customerName={auth.profile.name}
      customerEmail={auth.user.email}
      subscription={subscription}
      usage={usage}
    />
  );
}
