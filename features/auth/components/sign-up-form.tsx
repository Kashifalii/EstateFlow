"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { signUpAction, type AuthActionState } from "@/features/auth/actions";
import { AuthFormState, AuthSubmitButton } from "./auth-form-state";

export function SignUpForm() {
  const [state, formAction] = useActionState<AuthActionState | null, FormData>(
    signUpAction,
    null
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Email</label>
        <Input name="email" type="email" required autoComplete="email" />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Password</label>
        <Input
          name="password"
          type="password"
          required
          autoComplete="new-password"
          minLength={8}
        />
      </div>

      <AuthFormState state={state} />
      <AuthSubmitButton label="Create account" />
    </form>
  );
}

