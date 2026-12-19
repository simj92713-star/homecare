import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoUploader } from "@/components/inquiries/photo-uploader";
import { getInquiry } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDateTime, formatWon } from "@/lib/utils/format";
import {
  appointmentStatusLabels,
  displayQuoteStatus,
  inquiryStatusLabels,
  quoteStatusLabels,
} from "@/types/domain";

export default async function InquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const inquiry = await getInquiry(supabase, id);
  if (!inquiry) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{inquiry.customerName}</h1>
          <p className="text-slate-600">
            {inquiry.phone} · {inquiry.address}
          </p>
          <p className="text-sm text-slate-500">
            {inquiryStatusLabels[inquiry.status]} · {inquiry.source}
          </p>
        </div>
        <Link className="text-sm text-sky-800" href={`/inquiries/${inquiry.id}/edit`}>
          수정
        </Link>
      </div>
      {inquiry.memo ? (
        <p className="rounded-xl bg-white p-4 text-sm whitespace-pre-wrap">{inquiry.memo}</p>
      ) : null}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">사진</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {inquiry.photos.map((photo) => (
            <figure key={photo.id}>
              {photo.signedUrl ? (
                // Signed URLs expire and are not a stable remote image source.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.signedUrl}
                  alt={photo.originalFilename}
                  className="h-32 w-full rounded-lg object-cover"
                />
              ) : (
                <p className="text-sm">{photo.originalFilename}</p>
              )}
            </figure>
          ))}
        </div>
        <PhotoUploader inquiryId={inquiry.id} currentCount={inquiry.photos.length} />
      </section>
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">견적</h2>
          <Link className="text-sm text-sky-800" href={`/inquiries/${inquiry.id}/quotes/new`}>
            견적 작성
          </Link>
        </div>
        {inquiry.quotes.length === 0 ? <p className="text-sm text-slate-500">저장된 견적이 없습니다.</p> : null}
        <ul className="space-y-2">
          {inquiry.quotes.map((quote) => {
            const shown = displayQuoteStatus(quote);
            return (
              <li key={quote.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <Link href={`/quotes/${quote.id}`}>
                  {quoteStatusLabels[shown]} · {formatWon(quote.totalAmount)} ·{" "}
                  {formatDateTime(quote.createdAt)}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">예약·작업</h2>
        {inquiry.appointments.length === 0 ? (
          <p className="text-sm text-slate-500">연결된 예약이 없습니다.</p>
        ) : (
          <ul className="space-y-2">
            {inquiry.appointments.map((appointment) => (
              <li key={appointment.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <Link href={`/appointments/${appointment.id}`}>
                  {formatDateTime(appointment.startAt)} · {appointmentStatusLabels[appointment.status]} ·{" "}
                  {appointment.assignedUserName}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
