"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/supabase/server";
import { requireRole } from "@/auth/server";
import type { AppRole } from "@/auth/roles";

const propertySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(4).max(140),
  description: z.string().max(8000).optional().nullable(),
  price: z.coerce.number().positive(),
  currency: z.string().min(3).max(6).default("USD"),
  type: z.string().min(2).max(32),
  bedrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  area_sqft: z.coerce.number().int().min(0).max(500000).optional().nullable(),
  address_line1: z.string().max(255).optional().nullable(),
  city: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  lat: z.coerce.number().min(-90).max(90).optional().nullable(),
  lng: z.coerce.number().min(-180).max(180).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft")
});

export type PropertyActionState =
  | { ok: true; id: string }
  | { ok: false; message: string };

export type SeedDemoActionState =
  | { ok: true; message: string }
  | { ok: false; message: string };

async function ensureAgentRole(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  currentRole: AppRole
) {
  if (currentRole === "agent" || currentRole === "admin") return currentRole;
  const { error } = await supabase
    .from("profiles")
    .update({ role: "agent" })
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  return "agent" as const;
}

export async function upsertPropertyAction(
  _prev: PropertyActionState | null,
  formData: FormData
): Promise<PropertyActionState> {
  const { user, role } = await requireRole("user");
  const supabase = await createServerSupabaseClient();

  // --- CLEAN DATA (fix validation issue) ---
  const raw = Object.fromEntries(formData.entries());

  const { image, ...rest } = raw as Record<string, any>;

  const cleaned = {
    ...rest,
    bedrooms: rest.bedrooms === "" ? null : rest.bedrooms,
    bathrooms: rest.bathrooms === "" ? null : rest.bathrooms,
    area_sqft: rest.area_sqft === "" ? null : rest.area_sqft,
    lat: rest.lat === "" ? null : rest.lat,
    lng: rest.lng === "" ? null : rest.lng,
    address_line1: rest.address_line1 === "" ? null : rest.address_line1,
    description: rest.description === "" ? null : rest.description,
  };

  const parsed = propertySchema.safeParse(cleaned);

  if (!parsed.success) {
    console.error(parsed.error.flatten());
    return { ok: false, message: "Invalid property data." };
  }

  try {
    await ensureAgentRole(supabase, user.id, role);
  } catch (e) {
    return {
      ok: false,
      message:
        e instanceof Error ? e.message : "Could not enable agent access."
    };
  }

  const payload = {
    ...parsed.data,
    agent_id: user.id
  };

  // --- SAVE PROPERTY ---
  const { data, error } = await supabase
    .from("properties")
    .upsert(payload, { onConflict: "id" })
    .select("id")
    .single();

  if (error) return { ok: false, message: error.message };

  const propertyId = data.id;

  // --- IMAGE UPLOAD ---
  const file = formData.get("image") as File;

  if (file && file.size > 0) {
    const filePath = `public/${Date.now()}-${file.name}`;

    const { data: uploadData, error: uploadError } =
      await supabase.storage
        .from("property-images")
        .upload(filePath, file);

    if (!uploadError) {
      await supabase.from("property_images").insert({
        property_id: propertyId,
        path: uploadData.path,
        is_cover: true
      });
    } else {
      console.error(uploadError.message);
    }
  }

  revalidatePath("/properties");
  revalidatePath("/dashboard/properties");
  revalidatePath("/dashboard");

  return { ok: true, id: propertyId };
}
export async function deletePropertyAction(id: string) {
  const { user, role } = await requireRole("agent");
  const supabase = await createServerSupabaseClient();

  const q = supabase.from("properties").delete().eq("id", id);
  const { error } =
    role === "admin" ? await q : await q.eq("agent_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/properties");
  revalidatePath("/dashboard/properties");
}

export async function seedDemoListingsAction(
  _prev: SeedDemoActionState | null
): Promise<SeedDemoActionState> {
  const { user, role } = await requireRole("user");
  const supabase = await createServerSupabaseClient();

  try {
    await ensureAgentRole(supabase, user.id, role);
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not enable agent access."
    };
  }

  const demo = [
    {
      agent_id: user.id,
      title: "Modern Family House in DHA Phase 6",
      description:
        "A bright 5-bedroom home with modern interior, landscaped lawn, and secure street access near schools and cafes.",
      price: 48500000,
      currency: "PKR",
      type: "house",
      bedrooms: 5,
      bathrooms: 5,
      area_sqft: 4200,
      address_line1: "Main Khayaban-e-Ittehad",
      city: "Karachi",
      country: "Pakistan",
      status: "published"
    },
    {
      agent_id: user.id,
      title: "Corner Commercial Plot on Main Boulevard",
      description:
        "Prime corner plot suitable for offices, clinic, or mixed-use retail development in a high-footfall block.",
      price: 72000000,
      currency: "PKR",
      type: "plot",
      bedrooms: null,
      bathrooms: null,
      area_sqft: 3600,
      address_line1: "Sector C Commercial",
      city: "Islamabad",
      country: "Pakistan",
      status: "published"
    },
    {
      agent_id: user.id,
      title: "City View Apartment Near Business District",
      description:
        "3-bedroom apartment with open-plan living, covered parking, and 24/7 building management for professionals.",
      price: 25800000,
      currency: "PKR",
      type: "apartment",
      bedrooms: 3,
      bathrooms: 3,
      area_sqft: 1850,
      address_line1: "Jinnah Avenue Residences",
      city: "Lahore",
      country: "Pakistan",
      status: "published"
    }
  ];

  const { error } = await supabase.from("properties").insert(demo);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/properties");
  return { ok: true, message: "Demo listings added successfully." };
}

