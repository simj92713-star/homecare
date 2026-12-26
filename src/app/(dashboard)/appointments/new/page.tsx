import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { Card, PageHeader } from "@/components/ui/page";
import { getAuth } from "@/lib/auth/session";
import { getQuote, listMembers } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ inquiryId?: string; quoteId?: string }>;
}) {
  const { inquiryId, quoteId } = await searchParams;
  if (!inquiryId || !quoteId) notFound();
  const supabase = await createServerSupabase();
  const [result, members, auth] = await Promise.all([
    getQuote(supabase, quoteId),
    listMembers(supabase),
    getAuth(),
  ]);
  if (!result || result.quote.inquiryId !== inquiryId || result.quote.status !== "accepted") {
    notFound();
  }
  const userId = "reason" in auth ? "" : auth.user.id;

  return (
    <div className="space-y-5">
      <PageHeader
        title="예약 등록"
        description={`${result.customer?.name ?? "고객"} · ${result.customer?.address ?? ""}`}
      />
      <Card>
        <AppointmentForm
          inquiryId={inquiryId}
          quoteId={quoteId}
          members={members}
          defaultAssigneeId={userId || members[0]?.id || ""}
        />
      </Card>
    </div>
  );
}
