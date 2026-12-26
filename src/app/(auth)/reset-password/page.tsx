import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { hasSupabaseEnv } from "@/lib/supabase/server";

export default function ResetPasswordPage() {
  if (!hasSupabaseEnv()) {
    return <p className="text-base text-red-700">Supabase 연결 정보가 없습니다.</p>;
  }
  return (
    <div className="space-y-4">
      <ResetPasswordForm />
      <Link className="inline-flex min-h-11 items-center text-base font-semibold text-brand-dark underline" href="/login">
        로그인으로 돌아가기
      </Link>
    </div>
  );
}
