import { redirect } from "next/navigation";
import { Card, PrimaryLink } from "@/components/ui/page";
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
    <Card className="mx-auto max-w-lg text-center">
      <h1 className="text-2xl font-bold text-ink">정기 구독을 시작하지 못했습니다</h1>
      <p className="mt-3 text-base text-muted">{message}</p>
      {code ? <p className="mt-2 text-sm text-muted">{code}</p> : null}
      <div className="mt-6 flex justify-center">
        <PrimaryLink href="/settings/billing">구독 결제로 돌아가기</PrimaryLink>
      </div>
    </Card>
  );
}
