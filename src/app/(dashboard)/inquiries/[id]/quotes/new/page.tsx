import { notFound } from "next/navigation";
import { QuoteEditor } from "@/components/quotes/quote-editor";
import { Card, PageHeader } from "@/components/ui/page";
import { getInquiry, listPriceItems } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function NewQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const [inquiry, priceItems] = await Promise.all([
    getInquiry(supabase, id),
    listPriceItems(supabase),
  ]);
  if (!inquiry) notFound();

  return (
    <div className="space-y-5">
      <PageHeader
        title="견적 작성"
        description={`${inquiry.customerName} · ${inquiry.address}`}
      />
      <Card>
        <QuoteEditor inquiryId={inquiry.id} priceItems={priceItems} />
      </Card>
    </div>
  );
}
