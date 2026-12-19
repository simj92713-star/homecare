"use client";

import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export function LogoutButton() {
  const router = useRouter();

  return (
    <button
      className="text-sm text-slate-600 underline-offset-2 hover:underline"
      type="button"
      onClick={async () => {
        const supabase = createBrowserSupabase();
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
      }}
    >
      로그아웃
    </button>
  );
}
