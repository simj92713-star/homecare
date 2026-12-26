import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "@/components/ui/loading";

export const inputClass =
  "w-full min-h-12 rounded-xl border border-line bg-white px-4 py-3 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2 text-base">
      <span className="font-semibold text-ink">{label}</span>
      {children}
      {error ? <span className="block text-sm text-red-700">{error}</span> : null}
    </label>
  );
}

export function Button({
  variant = "primary",
  className = "",
  pending = false,
  pendingLabel,
  disabled,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  pending?: boolean;
  pendingLabel?: string;
}) {
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "border border-line bg-white text-ink hover:bg-page",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  }[variant];

  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-2 text-base font-semibold disabled:cursor-wait disabled:opacity-70 ${styles} ${className}`}
      disabled={disabled || pending}
      aria-busy={pending}
      {...props}
    >
      {pending ? <Spinner className="h-5 w-5" /> : null}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
      {children}
    </p>
  );
}
