import Image from "next/image";
import Link from "next/link";
import type { PropertyListItem } from "@/features/properties/types";
import { publicStorageUrl, PROPERTY_IMAGES_BUCKET } from "@/supabase/storage";

export function PropertyCard({ property }: { property: PropertyListItem }) {
  const coverUrl = property.cover_image_path
    ? publicStorageUrl(PROPERTY_IMAGES_BUCKET, property.cover_image_path)
    : null;

  return (
    <Link
      href={`/properties/${property.id}`}
      className="group overflow-hidden rounded-2xl border bg-card transition-colors hover:bg-muted/30"
    >
      <div className="relative aspect-[4/3] bg-muted">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="line-clamp-1 text-sm font-semibold tracking-tight">
            {property.title}
          </h3>
          <div className="text-sm font-medium tabular-nums">
            {property.currency} {property.price.toLocaleString()}
          </div>
        </div>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {property.city}, {property.country}
        </p>
        <p className="text-xs text-muted-foreground">
          {property.type}
          {property.bedrooms ? ` • ${property.bedrooms} bd` : ""}
          {property.bathrooms ? ` • ${property.bathrooms} ba` : ""}
        </p>
      </div>
    </Link>
  );
}
