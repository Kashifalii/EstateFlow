import "server-only";
import { createServerSupabaseClient } from "@/supabase/server";

export async function isFavorited(propertyId: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return false;

  const { data, error } = await supabase
    .from("favorites")
    .select("property_id") // ✅ FIXED
    .eq("user_id", auth.user.id)
    .eq("property_id", propertyId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return !!data;
}