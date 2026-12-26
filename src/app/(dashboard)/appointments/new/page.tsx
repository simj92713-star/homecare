import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { Card, PageHeader } from "@/components/ui/page";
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
  const result = await getQuote(supabase, quoteId);
  if (!result || result.quote.inquiryId !== inquiryId || result.quote.status !== "accepted") {
    notFound();
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const members = await listMembers(supabase);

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
          defaultAssigneeId={user?.id ?? members[0]?.id ?? ""}
        />
      </Card>
    </div>
  );
}
