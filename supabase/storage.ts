// supabase/storage.ts

export const PROPERTY_IMAGES_BUCKET = "property-images";

export function publicStorageUrl(bucket: string, path: string) {
  if (!path) return null;

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!base) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }

  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}