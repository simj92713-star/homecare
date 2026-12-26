"use client";

import { useRouter } from "next/navigation";
import { LogoutIcon } from "@/components/ui/icons";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export function LogoutButton() {
  const router = useRouter();

  return (
    <button
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 text-base font-semibold text-ink hover:bg-page"
      type="button"
      onClick={async () => {
        const supabase = createBrowserSupabase();
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
      }}
    >
      <LogoutIcon className="h-5 w-5" />
      로그아웃
    </button>
  );
}
