export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      aria-hidden
    />
  );
}

export function PageLoading({ label = "불러오는 중" }: { label?: string }) {
  return (
    <div
      className="flex min-h-64 flex-col items-center justify-center gap-3 py-16"
      role="status"
      aria-live="polite"
    >
      <Spinner className="h-10 w-10 text-brand" />
      <p className="text-base font-semibold text-ink">{label}</p>
    </div>
  );
}

export function LoadingOverlay({ label = "불러오는 중" }: { label?: string }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-page/75"
      role="status"
      aria-live="polite"
    >
      <div className="flex min-w-44 flex-col items-center gap-3 rounded-2xl border border-line bg-white px-8 py-6 shadow-[0_8px_24px_rgba(27,42,36,0.08)]">
        <Spinner className="h-10 w-10 text-brand" />
        <p className="text-base font-semibold text-ink">{label}</p>
      </div>
    </div>
  );
}
