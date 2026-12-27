import Link from "next/link";
import { business } from "@/lib/business";

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-line pt-6 text-base leading-7 text-muted">
      <p className="font-semibold text-ink">{business.legalName}</p>
      <p>대표자 {business.representative}</p>
      <p>사업자등록번호 {business.registrationNumber}</p>
      <p>{business.address}</p>
      {business.phone ? <p>전화 {business.phone}</p> : null}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/terms" className="font-semibold text-brand-dark underline">
          이용약관
        </Link>
        <Link href="/privacy" className="font-semibold text-brand-dark underline">
          개인정보 처리방침
        </Link>
        <Link href="/refund" className="font-semibold text-brand-dark underline">
          환불 정책
        </Link>
      </p>
    </footer>
  );
}
