export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">홈케어 견적·예약</h1>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">{children}</section>
    </main>
  );
}
