import { notFound } from "next/navigation";
import { requireRole } from "@/auth/server";
import { getPropertyById } from "@/features/properties/queries";
import { PropertyForm } from "@/features/properties/components/property-form";

export default async function EditPropertyPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("agent");
  const { id } = await params;
  const property = await getPropertyById(id);
  if (!property) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Edit listing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update details and publish when ready.
        </p>
      </div>
      <div className="rounded-2xl border bg-card p-6">
        <PropertyForm initial={property} />
      </div>
    </div>
  );
}

