import { requireRole } from "@/auth/server";
import { listFavorites } from "@/features/users/queries";
import { PropertyCard } from "@/features/properties/components/property-card";

export default async function FavoritesPage() {
  await requireRole("user");
  const favorites = await listFavorites();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Favorites</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Properties you’ve saved.
        </p>
      </div>

      {favorites.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((p: any) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          No favorites yet.
        </div>
      )}
    </div>
  );
}

