import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark } from "@/components/ui/icons";
import { business } from "@/lib/business";

export function LegalPage({
  eyebrow,
  title,
  effectiveDate,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  effectiveDate: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
}) {
  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8 sm:py-12">
      <header className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark className="h-12 w-12" />
          <div>
            <p className="text-lg font-bold text-ink">{business.serviceName}</p>
            <p className="text-sm text-muted">{eyebrow}</p>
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
        <h1 className="text-[2rem] font-bold leading-tight tracking-tight text-ink">{title}</h1>
        <p className="mt-3 text-base text-muted">시행일 {effectiveDate}</p>
        <p className="mt-4 text-lg leading-8 text-muted">{intro}</p>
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
