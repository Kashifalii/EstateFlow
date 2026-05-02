"use client";

import { useFormStatus } from "react-dom";
import type { AuthActionState } from "@/features/auth/actions";

export function AuthFormState({ state }: { state: AuthActionState | null }) {
  if (!state) return null;
  if (state.ok && !state.message) return null;

  return (
    <p
      className={
        state.ok
          ? "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
          : "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      }
    >
      {state.message}
    </p>
  );
}

export function AuthSubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
    >
      {pending ? "Working…" : label}
    </button>
  );
}

