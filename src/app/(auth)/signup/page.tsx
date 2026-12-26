import { SignupForm } from "@/components/auth/auth-forms";
import { hasSupabaseEnv } from "@/lib/supabase/server";

export default function SignupPage() {
  if (!hasSupabaseEnv()) {
    return <p className="text-base text-red-700">Supabase 연결 정보가 없습니다.</p>;
  }
  return <SignupForm />;
}
