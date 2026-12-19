import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/appointment-form";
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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">예약 등록</h1>
      <p className="text-sm text-slate-600">
        {result.customer?.name} · {result.customer?.address}
      </p>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <AppointmentForm
          inquiryId={inquiryId}
          quoteId={quoteId}
          members={members}
          defaultAssigneeId={user?.id ?? members[0]?.id ?? ""}
        />
      </div>
    </div>
  );
}
