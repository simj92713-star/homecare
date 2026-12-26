import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/components/ui/icons";
import { LinkPending, LinkPendingSwap } from "@/components/ui/link-pending";
import { Spinner } from "@/components/ui/loading";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(27,42,36,0.04)] ${className}`}>
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-[1.75rem] font-bold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 text-base text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-line bg-white px-5 py-8 text-center text-base text-muted">
      {children}
    </p>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "warn" | "danger";
}) {
  const styles = {
    neutral: "bg-page text-muted",
    brand: "bg-brand-soft text-brand-dark",
    warn: "bg-amber-50 text-amber-900",
    danger: "bg-red-50 text-red-800",
  }[tone];

  return (
    <span className={`inline-flex min-h-8 items-center rounded-full px-3 text-sm font-medium ${styles}`}>
      {children}
    </span>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-brand-dark hover:underline"
    >
      <LinkPending>{children}</LinkPending>
    </Link>
  );
}

export function PrimaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-semibold text-white hover:bg-brand-dark sm:w-auto"
    >
      <LinkPending spinnerClassName="h-5 w-5">{children}</LinkPending>
    </Link>
  );
}

export function SecondaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-base font-semibold text-ink hover:bg-page sm:w-auto"
    >
      <LinkPending spinnerClassName="h-5 w-5">{children}</LinkPending>
    </Link>
  );
}

export function ListCard({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(27,42,36,0.04)] hover:border-brand/40"
    >
      <div className="min-w-0 flex-1">{children}</div>
      <LinkPendingSwap
        idle={<ChevronRightIcon className="h-5 w-5 shrink-0 text-muted" />}
        busy={<Spinner className="h-5 w-5 shrink-0 text-brand" />}
      />
    </Link>
  );
}

export function MenuLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-16 items-center gap-4 rounded-2xl border border-line bg-white px-4 py-4 hover:border-brand/40"
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-dark">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold text-ink">{title}</span>
        <span className="block text-sm text-muted">{description}</span>
      </span>
      <LinkPendingSwap
        idle={<ChevronRightIcon className="h-5 w-5 text-muted" />}
        busy={<Spinner className="h-5 w-5 text-brand" />}
      />
    </Link>
  );
}
