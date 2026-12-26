import { notFound } from "next/navigation";
import { PhotoUploader } from "@/components/inquiries/photo-uploader";
import { MapPinIcon, PhoneIcon } from "@/components/ui/icons";
import {
  Card,
  EmptyState,
  ListCard,
  PageHeader,
  PrimaryLink,
  SecondaryLink,
  StatusBadge,
} from "@/components/ui/page";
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
      <PageHeader
        title={inquiry.customerName}
        action={<SecondaryLink href={`/inquiries/${inquiry.id}/edit`}>수정</SecondaryLink>}
      />
      <Card>
        <div className="mb-3">
          <StatusBadge tone={inquiry.status === "new" ? "warn" : "brand"}>
            {inquiryStatusLabels[inquiry.status]}
          </StatusBadge>
        </div>
        <p className="flex items-center gap-2 text-lg">
          <PhoneIcon className="h-5 w-5 text-brand" />
          {inquiry.phone}
        </p>
        <p className="mt-2 flex items-start gap-2 text-base text-muted">
          <MapPinIcon className="mt-1 h-5 w-5 shrink-0 text-brand" />
          {inquiry.address}
        </p>
        <p className="mt-2 text-sm text-muted">유입 경로 {inquiry.source}</p>
      </Card>
      {inquiry.memo ? (
        <Card>
          <h2 className="mb-2 text-lg font-bold">문의 메모</h2>
          <p className="whitespace-pre-wrap text-base">{inquiry.memo}</p>
        </Card>
      ) : null}
      <Card className="space-y-4">
        <h2 className="text-lg font-bold">사진</h2>
        {inquiry.photos.length === 0 ? (
          <p className="text-base text-muted">첨부된 사진이 없습니다.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {inquiry.photos.map((photo) => (
              <figure key={photo.id}>
                {photo.signedUrl ? (
                  // Signed URLs expire and are not a stable remote image source.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.signedUrl}
                    alt={photo.originalFilename}
                    className="h-32 w-full rounded-xl object-cover"
                  />
                ) : (
                  <p className="text-base">{photo.originalFilename}</p>
                )}
              </figure>
            ))}
          </div>
        )}
        <PhotoUploader inquiryId={inquiry.id} currentCount={inquiry.photos.length} />
      </Card>
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold">견적</h2>
          <PrimaryLink href={`/inquiries/${inquiry.id}/quotes/new`}>견적 작성</PrimaryLink>
        </div>
        {inquiry.quotes.length === 0 ? (
          <EmptyState>저장된 견적이 없습니다.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {inquiry.quotes.map((quote) => {
              const shown = displayQuoteStatus(quote);
              return (
                <li key={quote.id}>
                  <ListCard href={`/quotes/${quote.id}`}>
                    <p className="text-lg font-semibold">{formatWon(quote.totalAmount)}</p>
                    <p className="text-base text-muted">
                      {quoteStatusLabels[shown]} · {formatDateTime(quote.createdAt)}
                    </p>
                  </ListCard>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">예약·작업</h2>
        {inquiry.appointments.length === 0 ? (
          <EmptyState>연결된 예약이 없습니다.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {inquiry.appointments.map((appointment) => (
              <li key={appointment.id}>
                <ListCard href={`/appointments/${appointment.id}`}>
                  <p className="text-lg font-semibold">{formatDateTime(appointment.startAt)}</p>
                  <p className="text-base text-muted">
                    {appointmentStatusLabels[appointment.status]} · {appointment.assignedUserName}
                  </p>
                </ListCard>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
