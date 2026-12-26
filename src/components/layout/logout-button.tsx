"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogoutIcon } from "@/components/ui/icons";
import { LoadingOverlay, Spinner } from "@/components/ui/loading";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <>
      {pending ? <LoadingOverlay label="로그아웃 중" /> : null}
      <button
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 text-base font-semibold text-ink hover:bg-page disabled:cursor-wait disabled:opacity-70"
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={async () => {
          setPending(true);
          const supabase = createBrowserSupabase();
          await supabase.auth.signOut();
          router.push("/login");
          router.refresh();
        }}
      >
        {pending ? <Spinner className="h-5 w-5" /> : <LogoutIcon className="h-5 w-5" />}
        {pending ? "로그아웃 중" : "로그아웃"}
      </button>
    </>
  );
}
