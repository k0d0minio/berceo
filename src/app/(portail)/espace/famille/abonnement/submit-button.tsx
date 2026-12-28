"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

/*
 * The submit button of a form of the subscription page: greyed and not
 * clickable again while its server action runs (same model as the favoris
 * MarkButton).
 */
export function SubmitButton({ children, chosen = false }: { children: ReactNode; chosen?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={chosen ? "taupe" : "raye"} disabled={pending} aria-busy={pending}>
      {children}
    </Button>
  );
}
