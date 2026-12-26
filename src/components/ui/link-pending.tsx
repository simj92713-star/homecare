"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/loading";

export function LinkPending({
  children,
  spinnerClassName = "h-4 w-4",
}: {
  children: ReactNode;
  spinnerClassName?: string;
}) {
  const { pending } = useLinkStatus();

  return (
    <span className="inline-flex items-center gap-2">
      {pending ? <Spinner className={spinnerClassName} /> : null}
      {children}
    </span>
  );
}

export function LinkPendingSwap({
  idle,
  busy,
}: {
  idle: ReactNode;
  busy: ReactNode;
}) {
  const { pending } = useLinkStatus();
  return pending ? busy : idle;
}
