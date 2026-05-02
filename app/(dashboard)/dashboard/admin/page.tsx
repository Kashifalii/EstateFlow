import { requireRole } from "@/auth/server";
import { createServerSupabaseClient } from "@/supabase/server";

export default async function AdminPage() {
  await requireRole("admin");
  const supabase = await createServerSupabaseClient();

  const [{ count: properties }, { count: users }, { count: inquiries }] =
    await Promise.all([
      supabase.from("properties").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("inquiries").select("*", { count: "exact", head: true })
    ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Basic analytics and control surface.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-6">
          <div className="text-sm text-muted-foreground">Properties</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">
            {properties ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-6">
          <div className="text-sm text-muted-foreground">Users</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">
            {users ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-6">
          <div className="text-sm text-muted-foreground">Inquiries</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">
            {inquiries ?? 0}
          </div>
        </div>
      </div>
    </div>
  );
}

