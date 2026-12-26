import { LoginForm } from "@/components/auth/auth-forms";
import { hasSupabaseEnv } from "@/lib/supabase/server";

export default function LoginPage() {
  if (!hasSupabaseEnv()) {
    return (
      <p className="text-base text-red-700">
        Supabase 연결 정보가 없습니다. `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`과
        `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 넣은 뒤 다시 시작해 주세요.
      </p>
    );
  }
  return <LoginForm />;
}
