import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyCard } from "@/features/properties/components/property-card";
import { searchProperties } from "@/features/properties/queries";
import { Button } from "@/components/ui/button";

const allowedTypes = new Set(["house", "apartment", "villa", "commercial", "plot"]);

export default async function PropertyTypePage({
  params
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  if (!allowedTypes.has(type)) notFound();

  const listings = await searchProperties({ type });
  const title = `${type[0].toUpperCase()}${type.slice(1)} listings`;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse curated {type} options from published properties.
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/properties">Back to all listings</Link>
        </Button>
      </div>

      {listings.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          No {type} listings available right now.
        </div>
      )}
    </main>
  );
}
