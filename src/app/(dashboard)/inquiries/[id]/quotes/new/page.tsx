import { notFound } from "next/navigation";
import { QuoteEditor } from "@/components/quotes/quote-editor";
import { getInquiry, listPriceItems } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function NewQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const inquiry = await getInquiry(supabase, id);
  if (!inquiry) notFound();
  const priceItems = await listPriceItems(supabase);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">견적 작성</h1>
      <p className="text-sm text-slate-600">
        {inquiry.customerName} · {inquiry.address}
      </p>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <QuoteEditor inquiryId={inquiry.id} priceItems={priceItems} />
      </div>
    </div>
  );
}
