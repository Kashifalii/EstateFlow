"use server";

import { z } from "zod";
import { createServerSupabaseClient } from "@/supabase/server";

const schema = z.object({
  propertyId: z.string().uuid(),
  agentId: z.string().uuid(),
  requestedAt: z.string().datetime(),
  notes: z.string().max(2000).optional().nullable()
});

export type BookingActionState =
  | { ok: true }
  | { ok: false; message: string };

export async function requestBookingAction(
  _prev: BookingActionState | null,
  formData: FormData
): Promise<BookingActionState> {
  const parsed = schema.safeParse({
    propertyId: formData.get("propertyId"),
    agentId: formData.get("agentId"),
    requestedAt: formData.get("requestedAt"),
    notes: formData.get("notes")
  });
  if (!parsed.success)
    return { ok: false, message: "Please provide a valid date/time." };

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, message: "Please sign in first." };

  const { error } = await supabase.from("bookings").insert({
    user_id: data.user.id,
    agent_id: parsed.data.agentId,
    property_id: parsed.data.propertyId,
    requested_at: parsed.data.requestedAt,
    notes: parsed.data.notes ?? null
  });
  if (error) return { ok: false, message: error.message };

  return { ok: true };
}

