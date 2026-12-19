import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BillingFailPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const auth = await requireUser();
  if ("error" in auth) redirect("/login");

  const params = await searchParams;
  const message = firstParam(params.message) ?? "카드 등록이 취소되었거나 실패했습니다.";
  const code = firstParam(params.code);

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">정기 구독을 시작하지 못했습니다</h1>
      <p className="mt-3 text-sm text-slate-600">{message}</p>
      {code ? <p className="mt-2 text-xs text-slate-500">{code}</p> : null}
      <Link
        href="/settings/billing"
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-sky-700 px-5 text-sm font-semibold text-white hover:bg-sky-800"
      >
        구독 결제로 돌아가기
      </Link>
    </div>
  );
}
