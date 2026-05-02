"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/supabase/server";

const schema = z.object({ propertyId: z.string().uuid() });

export type FavoriteActionState =
  | { ok: true; favorited: boolean }
  | { ok: false; message: string };

export async function toggleFavoriteAction(
  _prev: FavoriteActionState | null,
  formData: FormData
): Promise<FavoriteActionState> {
  const parsed = schema.safeParse({ propertyId: formData.get("propertyId") });
  if (!parsed.success) return { ok: false, message: "Invalid property." };

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, message: "Please sign in first." };

  const { data: existing, error: readError } = await supabase
    .from("favorites")
    .select("property_id")
    .eq("user_id", data.user.id)
    .eq("property_id", parsed.data.propertyId)
    .maybeSingle();
  if (readError) return { ok: false, message: readError.message };

  if (existing) {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", data.user.id)
      .eq("property_id", parsed.data.propertyId);
    if (error) return { ok: false, message: error.message };
    revalidatePath("/dashboard/favorites");
    revalidatePath(`/properties/${parsed.data.propertyId}`);
    return { ok: true, favorited: false };
  }

  const { error } = await supabase.from("favorites").insert({
    user_id: data.user.id,
    property_id: parsed.data.propertyId
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath("/dashboard/favorites");
  revalidatePath(`/properties/${parsed.data.propertyId}`);
  return { ok: true, favorited: true };
}

