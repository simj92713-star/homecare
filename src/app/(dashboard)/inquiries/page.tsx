import Link from "next/link";
import { listInquiries } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils/format";
import { inquiryStatusLabels } from "@/types/domain";

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search = "" } = await searchParams;
  const supabase = await createServerSupabase();
  const inquiries = await listInquiries(supabase, { search });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">문의</h1>
        <Link
          href="/inquiries/new"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white"
        >
          새 문의
        </Link>
      </div>
      <form className="flex gap-2">
        <input
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          name="search"
          defaultValue={search}
          placeholder="고객명 또는 전화번호"
        />
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium"
          type="submit"
        >
          검색
        </button>
      </form>
      {inquiries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          표시할 문의가 없습니다. 새 문의를 등록해 주세요.
        </p>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((inquiry) => (
            <li key={inquiry.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <Link href={`/inquiries/${inquiry.id}`} className="block">
                <p className="font-medium">
                  {inquiry.customerName} · {inquiry.phone}
                </p>
                <p className="text-sm text-slate-600">{inquiry.address}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {inquiryStatusLabels[inquiry.status]} · {inquiry.source} ·{" "}
                  {formatDateTime(inquiry.createdAt)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
