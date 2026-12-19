import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteEditor } from "@/components/quotes/quote-editor";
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
  const result = await getQuote(supabase, id);
  if (!result) notFound();
  const priceItems = await listPriceItems(supabase);
  const shown = displayQuoteStatus(result.quote);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{formatWon(result.quote.totalAmount)}</h1>
          <p className="text-sm text-slate-600">
            {quoteStatusLabels[shown]} · {result.customer?.name}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link className="text-sky-800" href={`/quotes/${result.quote.id}/print`}>
            인쇄
          </Link>
          {result.quote.status === "accepted" ? (
            <Link
              className="text-sky-800"
              href={`/appointments/new?inquiryId=${result.quote.inquiryId}&quoteId=${result.quote.id}`}
            >
              예약 등록
            </Link>
          ) : null}
        </div>
      </div>
      <ul className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
        {result.quote.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 py-1">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatWon(item.amount)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-slate-100 pt-2">
          <span>추가 요금</span>
          <span>{formatWon(result.quote.extraAmount)}</span>
        </li>
      </ul>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <QuoteEditor
          inquiryId={result.quote.inquiryId}
          quote={result.quote}
          priceItems={priceItems}
        />
      </div>
    </div>
  );
}
