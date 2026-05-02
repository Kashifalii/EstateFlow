"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  createInquiryAction,
  type InquiryActionState
} from "@/features/users/actions";
import { AuthSubmitButton } from "@/features/auth/components/auth-form-state";

export function InquiryPanel({
  propertyId,
  agentId
}: {
  propertyId: string;
  agentId: string;
}) {
  const [state, formAction] = useActionState<
    InquiryActionState | null,
    FormData
  >(createInquiryAction, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success("Inquiry sent.");
    else toast.error(state.message);
  }, [state]);

  return (
    <div className="rounded-2xl border bg-card p-6">
      <h2 className="text-sm font-semibold tracking-tight">Send an inquiry</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Ask about availability, booking, or request a callback.
      </p>

      <form action={formAction} className="mt-4 space-y-3">
        <input type="hidden" name="propertyId" value={propertyId} />
        <input type="hidden" name="agentId" value={agentId} />
        <Textarea
          name="message"
          required
          minLength={10}
          placeholder="Hi, I’m interested in this property. Is it still available?"
        />
        <AuthSubmitButton label="Send inquiry" />
      </form>
    </div>
  );
}

