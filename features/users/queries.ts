import "server-only";

import { createServerSupabaseClient } from "@/supabase/server";

export async function isFavorited(propertyId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return false;

  const { data: fav, error } = await supabase
    .from("favorites")
    .select("property_id")
    .eq("user_id", data.user.id)
    .eq("property_id", propertyId)
    .maybeSingle();
  if (error) return false;
  return !!fav;
}

export async function listFavorites() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return [];

  const { data: rows, error } = await supabase
    .from("favorites")
    .select(
      "created_at, properties(id,agent_id,title,description,price,currency,type,bedrooms,bathrooms,area_sqft,address_line1,city,country,lat,lng,status,created_at,updated_at,property_images(path,is_cover))"
    )
    .eq("user_id", data.user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);

  return (rows ?? [])
    .map((r: any) => {
      const p = r.properties;
      if (!p) return null;
      const cover =
        p.property_images?.find?.((img: any) => img.is_cover)?.path ??
        p.property_images?.[0]?.path ??
        null;
      return { ...p, cover_image_path: cover };
    })
    .filter(Boolean);
}

