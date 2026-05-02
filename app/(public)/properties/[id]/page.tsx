import { notFound } from "next/navigation";
import { getPropertyById } from "@/features/properties/queries";
import { PropertyGallery } from "@/features/properties/components/property-gallery";
import { InquiryPanel } from "@/features/users/components/inquiry-panel";
import { BookingPanel } from "@/features/users/components/booking-panel";
import { FavoriteButton } from "@/features/users/components/favorite-button";
import { isFavorited } from "@/features/users/queries";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>; // ✅ FIX: params is async
}) {
  const { id } = await params; // ✅ FIX: must await

  // ✅ Guard against invalid id (prevents Supabase crash)
  if (!id || id === "undefined") {
    return notFound();
  }

  const property = await getPropertyById(id);

  if (!property) {
    return notFound();
  }

  const favorited = await isFavorited(property.id);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <PropertyGallery images={property.property_images ?? []} />

          <div className="rounded-2xl border bg-card p-6">
            <h1 className="text-2xl font-semibold tracking-tight">
              {property.title}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {property.city}, {property.country}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
              <span className="rounded-full border bg-muted px-3 py-1">
                {property.type}
              </span>

              {property.bedrooms ? (
                <span className="rounded-full border bg-muted px-3 py-1">
                  {property.bedrooms} bd
                </span>
              ) : null}

              {property.bathrooms ? (
                <span className="rounded-full border bg-muted px-3 py-1">
                  {property.bathrooms} ba
                </span>
              ) : null}

              {property.area_sqft ? (
                <span className="rounded-full border bg-muted px-3 py-1">
                  {property.area_sqft.toLocaleString()} sqft
                </span>
              ) : null}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-foreground/90">
              {property.description ?? "No description provided yet."}
            </p>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-6">
            <div className="text-sm text-muted-foreground">Price</div>

            <div className="mt-1 text-2xl font-semibold tabular-nums">
              {property.currency} {Number(property.price).toLocaleString()}
            </div>

            <div className="mt-4">
              <FavoriteButton
                propertyId={property.id}
                initialFavorited={favorited}
              />
            </div>
          </div>

          <BookingPanel propertyId={property.id} agentId={property.agent_id} />
          <InquiryPanel propertyId={property.id} agentId={property.agent_id} />
        </aside>
      </div>
    </main>
  );
}
