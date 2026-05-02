"use server";

import { z } from "zod";
import { createServerSupabaseClient } from "@/supabase/server";

const inquirySchema = z.object({
  propertyId: z.string().uuid(),
  agentId: z.string().uuid(),
  message: z.string().min(10).max(2000)
});

export type InquiryActionState =
  | { ok: true }
  | { ok: false; message: string };

export async function createInquiryAction(
  _prev: InquiryActionState | null,
  formData: FormData
): Promise<InquiryActionState> {
  const parsed = inquirySchema.safeParse({
    propertyId: formData.get("propertyId"),
    agentId: formData.get("agentId"),
    message: formData.get("message")
  });
  if (!parsed.success)
    return { ok: false, message: "Please enter a valid message." };

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, message: "Please sign in first." };

  const { error } = await supabase.from("inquiries").insert({
    user_id: data.user.id,
    agent_id: parsed.data.agentId,
    property_id: parsed.data.propertyId,
    message: parsed.data.message
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

