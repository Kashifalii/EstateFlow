import { requireRole } from "@/auth/server";
import { PropertyForm } from "@/features/properties/components/property-form";

export default async function NewPropertyPage() {
  await requireRole("user");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">New listing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Draft now, publish when ready.
        </p>
      </div>
      <div className="rounded-2xl border bg-card p-6">
        <PropertyForm />
      </div>
    </div>
  );
}

