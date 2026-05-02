import { PropertyFilters } from "@/features/properties/components/property-filters";
import { PropertyCard } from "@/features/properties/components/property-card";
import { PropertyMap } from "@/features/properties/components/property-map";
import Link from "next/link";
import {
  listPropertyFilterOptions,
  searchProperties
} from "@/features/properties/queries";

export default async function PropertiesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const city = typeof sp.city === "string" ? sp.city : undefined;
  const type = typeof sp.type === "string" ? sp.type : undefined;
  const minPrice =
    typeof sp.minPrice === "string" ? Number(sp.minPrice) : undefined;
  const maxPrice =
    typeof sp.maxPrice === "string" ? Number(sp.maxPrice) : undefined;

  const properties = await searchProperties({
    q,
    city,
    type,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined
  });
  const options = await listPropertyFilterOptions();

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Filter by location, type, and price.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["house", "apartment", "plot", "commercial"].map((item) => (
          <Link
            key={item}
            href={`/properties/type/${item}`}
            className="rounded-full border bg-card px-3 py-1 text-xs font-medium capitalize text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {item}
          </Link>
        ))}
      </div>

      <PropertyFilters cities={options.cities} types={options.types} />

      <PropertyMap properties={properties} />

      {properties.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          No properties match your filters. Try clearing filters or add demo listings from dashboard.
        </div>
      )}
    </main>
  );
}

