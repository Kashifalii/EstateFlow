"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  seedDemoListingsAction,
  type SeedDemoActionState
} from "@/features/properties/actions";
import { AuthSubmitButton } from "@/features/auth/components/auth-form-state";

export function SeedDemoButton() {
  const [state, formAction] = useActionState<SeedDemoActionState | null, FormData>(
    seedDemoListingsAction,
    null
  );

  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  return (
    <form action={formAction}>
      <AuthSubmitButton label="Add demo listings" />
    </form>
  );
}
