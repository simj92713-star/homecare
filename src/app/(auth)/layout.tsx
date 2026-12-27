import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark } from "@/components/ui/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <BrandMark className="h-12 w-12" />
        <div>
          <h1 className="text-2xl font-bold text-ink">홈케어 견적·예약</h1>
          <p className="text-base text-muted">문의부터 예약까지 한곳에서 관리합니다.</p>
        </div>
      </div>
      <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(27,42,36,0.04)]">
        {children}
      </section>
      <SiteFooter />
    </main>
  );
}
