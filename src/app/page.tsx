import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark, CalendarIcon, InboxIcon, PriceIcon } from "@/components/ui/icons";
import { PrimaryLink, SecondaryLink } from "@/components/ui/page";

const jobs = [
  {
    icon: InboxIcon,
    title: "문의 등록",
    description: "고객 이름, 전화번호, 주소, 사진을 한 건으로 남깁니다.",
  },
  {
    icon: PriceIcon,
    title: "견적 작성",
    description: "단가표로 금액을 계산하고, 확인한 뒤 견적서를 보여 줍니다.",
  },
  {
    icon: CalendarIcon,
    title: "예약 확인",
    description: "오늘 일정과 다시 연락할 고객을 휴대폰에서 바로 찾습니다.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8 sm:py-12">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandMark className="h-12 w-12" />
          <div>
            <p className="text-lg font-bold text-ink">홈케어 견적·예약</p>
            <p className="text-sm text-muted">에어컨 청소·설치 업체용</p>
          </div>
        </div>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center text-base font-semibold text-brand-dark underline"
        >
          로그인
        </Link>
      </header>

      <section className="mt-10">
        <p className="text-base font-semibold text-brand-dark">현장 업무용 관리 도구</p>
        <h1 className="mt-3 text-[2rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          문의, 견적, 예약을
          <br />
          한곳에서 관리합니다
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted">
          카카오톡과 메모에 흩어진 고객 문의를 모아 두고, 견적과 오늘 일정을 바로
          확인합니다.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <PrimaryLink href="/signup">무료로 시작하기</PrimaryLink>
          <SecondaryLink href="/login">이미 계정이 있습니다</SecondaryLink>
        </div>
        <p className="mt-3 text-base text-muted">문의 3건까지 무료로 써 볼 수 있습니다.</p>
      </section>

      <section className="mt-10 grid gap-3">
        {jobs.map((job) => {
          const Icon = job.icon;
          return (
            <article
              key={job.title}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-dark">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-ink">{job.title}</h2>
                  <p className="mt-1 text-base leading-7 text-muted">{job.description}</p>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-xl font-bold text-ink">요금</h2>
        <p className="mt-2 text-base leading-7 text-muted">
          처음에는 문의 3건까지 무료입니다. 더 쓰려면 PRO는 월 19,900원, 무제한은 월
          49,000원입니다.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/refund" className="text-base font-semibold text-brand-dark underline">
            환불 정책
          </Link>
          <Link href="/terms" className="text-base font-semibold text-brand-dark underline">
            이용약관
          </Link>
          <Link href="/privacy" className="text-base font-semibold text-brand-dark underline">
            개인정보 처리방침
          </Link>
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}
