import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { hasSupabaseEnv } from "@/lib/supabase/server";

export default function ResetPasswordPage() {
  if (!hasSupabaseEnv()) {
    return <p className="text-sm text-red-700">Supabase 연결 정보가 없습니다.</p>;
  }
  return (
    <div className="space-y-4">
      <ResetPasswordForm />
      <Link className="text-sm underline" href="/login">
        로그인으로 돌아가기
      </Link>
    </div>
  );
}
