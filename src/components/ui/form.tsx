import type { ButtonHTMLAttributes, ReactNode } from "react";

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
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "border border-line bg-white text-ink hover:bg-page",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  }[variant];

  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center rounded-xl px-4 py-2 text-base font-semibold disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
      {children}
    </p>
  );
}
