import Link from "next/link";
import { requireRole } from "@/auth/server";
import { listMyProperties } from "@/features/properties/queries";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/features/properties/components/property-card";
import { SeedDemoButton } from "@/features/properties/components/seed-demo-button";

export default async function MyPropertiesPage() {
  await requireRole("user");
  const properties = await listMyProperties();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">My listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage your properties.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/properties/new">New listing</Link>
        </Button>
      </div>

      {properties.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <div key={p.id} className="space-y-2">
              <PropertyCard property={p} />
              <div className="flex gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/dashboard/properties/${p.id}/edit`}>Edit</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No listings yet. Create your first listing or add demo data.
          </p>
          <div className="mx-auto mt-4 max-w-xs">
            <SeedDemoButton />
          </div>
        </div>
      )}
    </div>
  );
}

