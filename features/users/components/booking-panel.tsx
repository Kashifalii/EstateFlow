"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AuthSubmitButton } from "@/features/auth/components/auth-form-state";
import {
  requestBookingAction,
  type BookingActionState
} from "@/features/users/bookings";

export function BookingPanel({
  propertyId,
  agentId
}: {
  propertyId: string;
  agentId: string;
}) {
  const [state, formAction] = useActionState<BookingActionState | null, FormData>(
    requestBookingAction,
    null
  );

  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success("Booking request sent.");
    else toast.error(state.message);
  }, [state]);

  return (
    <div className="rounded-2xl border bg-card p-6">
      <h2 className="text-sm font-semibold tracking-tight">Request a viewing</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Choose a preferred date/time and we’ll follow up.
      </p>
      <form action={formAction} className="mt-4 space-y-3">
        <input type="hidden" name="propertyId" value={propertyId} />
        <input type="hidden" name="agentId" value={agentId} />
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Preferred date/time
          </label>
          <Input name="requestedAt" type="datetime-local" required />
        </div>
        <Textarea name="notes" placeholder="Notes (optional)…" />
        <AuthSubmitButton label="Request booking" />
      </form>
    </div>
  );
}

