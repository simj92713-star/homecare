import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "환불 정책 · 홈케어 견적·예약",
  description: "홈케어 견적·예약 구독의 해지와 환불 기준입니다.",
};

const sections = [
  {
    title: "적용 대상",
    paragraphs: [
      "이 기준은 홈케어 견적·예약의 유료 구독에 적용됩니다. 판매 상품은 에어컨 청소·설치 업체가 문의, 견적, 예약을 관리하는 소프트웨어 이용권입니다.",
      "무료 요금제는 결제 금액이 없습니다. 새 문의 3건까지 사용할 수 있고, 이미 저장한 기록은 한도가 끝난 뒤에도 볼 수 있습니다.",
    ],
  },
  {
    title: "상품과 제공 기간",
    paragraphs: [
      "PRO는 월 19,900원, 무제한은 월 49,000원입니다. 연간 결제는 같은 요금의 10개월분으로, PRO 199,000원, 무제한 490,000원입니다.",
      "월간 상품의 제공 기간은 결제일부터 다음 결제일 전날까지입니다. 연간 상품의 제공 기간은 결제일부터 1년입니다. 가장 긴 제공 기간은 1년입니다.",
      "PRO는 서울 시간 기준 한 달에 새 문의 10건까지 등록할 수 있습니다. 무제한은 문의 등록 횟수 제한이 없습니다. 견적과 예약은 횟수에 포함되지 않습니다.",
    ],
  },
  {
    title: "결제",
    paragraphs: [
      "대표 계정이 카드를 등록하면 선택한 요금의 첫 결제가 바로 진행됩니다. 이후에는 같은 카드로 월간 또는 연간 주기에 맞춰 자동 결제됩니다.",
      "결제 금액은 화면에 표시된 금액과 같습니다. 부가세가 별도로 더해지지 않습니다.",
    ],
  },
  {
    title: "해지",
    paragraphs: [
      "해지는 대표 계정이 로그인 후 설정, 정기 구독에서 할 수 있습니다. 해지하면 다음 자동 결제는 청구되지 않습니다.",
      "이미 결제된 기간은 다음 결제일까지 그대로 이용할 수 있습니다. 그 기간이 끝나면 무료 요금제로 바뀌고, 새 문의는 남은 무료 한도 안에서만 등록됩니다. 기존 문의, 견적, 예약 기록은 계속 볼 수 있습니다.",
    ],
  },
  {
    title: "환불",
    paragraphs: [
      "이미 결제된 이용 기간은 다음 결제일까지 제공되므로, 그 기간의 이용료는 중도 환불되지 않습니다. 해지의 효과는 다음 결제부터 청구가 멈추는 것입니다.",
      "같은 구독 금액이 중복으로 결제되었거나, 시스템 오류로 청구된 금액은 확인 후 전액 환불합니다.",
      "첫 결제 후 7일 안에 해지하고, 그 결제 이후 새 문의를 한 건도 등록하지 않았다면 첫 결제 금액을 전액 환불합니다. 환불 후에는 무료 요금제로 돌아갑니다.",
      "환불은 결제에 사용한 카드 승인 취소로 처리합니다. 카드사에 반영되기까지 영업일 기준 3일에서 7일이 걸릴 수 있습니다.",
    ],
  },
  {
    title: "결제 실패",
    paragraphs: [
      "자동 결제가 실패하면 유료 이용은 중단되고 무료 한도로 돌아갑니다. 실패 금액을 다른 수단으로 대신 청구하지 않습니다.",
      "다시 구독하면 새 카드 등록과 첫 결제가 진행됩니다.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8 sm:py-12">
      <header className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark className="h-12 w-12" />
          <div>
            <p className="text-lg font-bold text-ink">홈케어 견적·예약</p>
            <p className="text-sm text-muted">환불 정책</p>
          </div>
        </Link>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center text-base font-semibold text-brand-dark underline"
        >
          로그인
        </Link>
      </header>

      <section className="mt-10">
        <h1 className="text-[2rem] font-bold leading-tight tracking-tight text-ink">
          환불 정책
        </h1>
        <p className="mt-3 text-base text-muted">시행일 2026년 12월 26일</p>
        <p className="mt-4 text-lg leading-8 text-muted">
          구독 전에 해지와 환불 기준을 확인할 수 있습니다. 카드 등록 화면에서도 같은
          내용을 다시 볼 수 있습니다.
        </p>
      </section>

      <div className="mt-8 space-y-4">
        {sections.map((section) => (
          <section key={section.title} className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-xl font-bold text-ink">{section.title}</h2>
            <div className="mt-3 space-y-3">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-base leading-7 text-ink">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <SiteFooter />
    </main>
  );
}
