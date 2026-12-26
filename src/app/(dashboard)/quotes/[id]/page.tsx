import { notFound } from "next/navigation";
import { QuoteEditor } from "@/components/quotes/quote-editor";
import { PrintIcon } from "@/components/ui/icons";
import { Card, PageHeader, PrimaryLink, SecondaryLink, StatusBadge } from "@/components/ui/page";
import { getQuote, listPriceItems } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatWon } from "@/lib/utils/format";
import { displayQuoteStatus, quoteStatusLabels } from "@/types/domain";

export default async function QuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const [result, priceItems] = await Promise.all([
    getQuote(supabase, id),
    listPriceItems(supabase),
  ]);
  if (!result) notFound();
  const shown = displayQuoteStatus(result.quote);

  return (
    <div className="space-y-5">
      <PageHeader
        title={formatWon(result.quote.totalAmount)}
        description={result.customer?.name}
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <SecondaryLink href={`/quotes/${result.quote.id}/print`}>
              <PrintIcon className="h-5 w-5" />
              인쇄
            </SecondaryLink>
            {result.quote.status === "accepted" ? (
              <PrimaryLink
                href={`/appointments/new?inquiryId=${result.quote.inquiryId}&quoteId=${result.quote.id}`}
              >
                예약 등록
              </PrimaryLink>
            ) : null}
          </div>
        }
      />
      <div>
        <StatusBadge tone={shown === "accepted" ? "brand" : shown === "rejected" ? "danger" : "warn"}>
          {quoteStatusLabels[shown]}
        </StatusBadge>
      </div>
      <Card>
        <ul className="space-y-2 text-base">
          {result.quote.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-1">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span className="font-semibold">{formatWon(item.amount)}</span>
            </li>
          ))}
          <li className="flex justify-between border-t border-line pt-3">
            <span>추가 요금</span>
            <span className="font-semibold">{formatWon(result.quote.extraAmount)}</span>
          </li>
        </ul>
      </Card>
      <Card>
        <QuoteEditor
          inquiryId={result.quote.inquiryId}
          quote={result.quote}
          priceItems={priceItems}
        />
      </Card>
    </div>
  );
}
