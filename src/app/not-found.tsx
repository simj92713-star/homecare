import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark } from "@/components/ui/icons";
import { business } from "@/lib/business";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8 sm:py-12">
      <header className="flex items-center gap-3">
        <BrandMark className="h-12 w-12" />
        <div>
          <p className="text-lg font-bold text-ink">{business.serviceName}</p>
          <p className="text-sm text-muted">페이지 안내</p>
        </div>
      </header>

      <section className="mt-10 rounded-2xl border border-line bg-white p-5">
        <h1 className="text-[2rem] font-bold leading-tight tracking-tight text-ink">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted">
          주소가 잘못되었거나, 페이지가 옮겨졌을 수 있습니다. 처음 화면으로 돌아가
          다시 찾아 주세요.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-4 text-base font-semibold text-white hover:bg-brand-dark"
          >
            처음 화면으로
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line bg-white px-4 text-base font-semibold text-ink hover:bg-page"
          >
            로그인
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
