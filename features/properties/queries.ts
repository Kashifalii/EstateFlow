import "server-only";

import { createServerSupabaseClient } from "@/supabase/server";
import type { PropertyListItem } from "./types";

export type PropertySearchParams = {
  q?: string;
  type?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
};

export async function listPropertyFilterOptions() {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("properties")
    .select("city,type")
    .eq("status", "published")
    .limit(500);

  if (error) throw new Error(error.message);

  const citySet = new Set<string>();
  const typeSet = new Set<string>();

  for (const row of data ?? []) {
    if (row.city) citySet.add(row.city);
    if (row.type) typeSet.add(row.type);
  }

  return {
    cities: Array.from(citySet).sort((a, b) => a.localeCompare(b)),
    types: Array.from(typeSet).sort((a, b) => a.localeCompare(b)),
  };
}

export async function searchProperties(
  params: PropertySearchParams
): Promise<PropertyListItem[]> {
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("properties")
    .select(
      "id,agent_id,title,description,price,currency,type,bedrooms,bathrooms,area_sqft,address_line1,city,country,lat,lng,status,created_at,updated_at,property_images(path,is_cover)"
    )
    .eq("status", "published") // ✅ correct place for this
    .order("created_at", { ascending: false })
    .limit(50);

  if (params.q) query = query.ilike("title", `%${params.q}%`);
  if (params.type) query = query.eq("type", params.type);
  if (params.city) query = query.ilike("city", `%${params.city}%`);
  if (typeof params.minPrice === "number")
    query = query.gte("price", params.minPrice);
  if (typeof params.maxPrice === "number")
    query = query.lte("price", params.maxPrice);

  let data: any[] | null = null;
  let error: { message: string } | null = null;

  try {
    const result = await query;
    data = result.data;
    error = result.error;
  } catch (err) {
    if (err instanceof TypeError && err.message.includes("fetch failed")) {
      throw new Error(
        "Supabase request failed. Check your SUPABASE_URL and SUPABASE_ANON_KEY values in .env.local."
      );
    }
    throw err;
  }

  if (error) throw new Error(error.message);

  return (data ?? []).map((row: any) => {
    if (!row.id) {
      throw new Error("Property row missing ID"); // ✅ defensive check
    }

    const cover =
      row.property_images?.find?.((img: any) => img.is_cover)?.path ??
      row.property_images?.[0]?.path ??
      null;

    return {
      ...row,
      id: row.id,
      cover_image_path: cover,
    } as PropertyListItem;
  });
}

export async function getPropertyById(id: string) {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("properties")
    .select(
      "id,agent_id,title,description,price,currency,type,bedrooms,bathrooms,area_sqft,address_line1,city,country,lat,lng,status,created_at,updated_at,property_images(id,path,is_cover,created_at)"
    )
    .eq("id", id)
    .eq("status", "published") // ✅ IMPORTANT FIX
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
}

export async function listMyProperties() {
  const supabase = await createServerSupabaseClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) return [];

  const { data, error } = await supabase
    .from("properties")
    .select(
      "id,agent_id,title,description,price,currency,type,bedrooms,bathrooms,area_sqft,address_line1,city,country,lat,lng,status,created_at,updated_at,property_images(path,is_cover)"
    )
    .eq("agent_id", auth.user.id)
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row: any) => {
    const cover =
      row.property_images?.find?.((img: any) => img.is_cover)?.path ??
      row.property_images?.[0]?.path ??
      null;

    return {
      ...row,
      cover_image_path: cover,
    } as PropertyListItem;
  });
}