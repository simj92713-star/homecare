"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/form";

export function SubmitButton({
  children,
  pendingLabel,
  className = "",
  variant = "primary",
}: {
  children: string;
  pendingLabel: string;
  className?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      pending={pending}
      pendingLabel={pendingLabel}
      className={className}
    >
      {children}
    </Button>
  );
}
