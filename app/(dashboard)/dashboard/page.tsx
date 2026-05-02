import Link from "next/link";
import { requireRole } from "@/auth/server";
import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/supabase/server";
import { SeedDemoButton } from "@/features/properties/components/seed-demo-button";

export default async function DashboardPage() {
  const { role, user } = await requireRole("user");
  const supabase = await createServerSupabaseClient();

  const [{ count: myListings }, { count: favorites }, { count: inquiries }] =
    await Promise.all([
      supabase
        .from("properties")
        .select("*", { count: "exact", head: true })
        .eq("agent_id", user.id),
      supabase
        .from("favorites")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("inquiries")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
    ]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-6">
        <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Role: <span className="font-medium text-foreground">{role}</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild variant="secondary">
            <Link href="/properties">Browse listings</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/properties/new">Create a listing</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/ai-assistant">Ask AI assistant</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5">
          <div className="text-sm text-muted-foreground">My listings</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">
            {myListings ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <div className="text-sm text-muted-foreground">Saved favorites</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">
            {favorites ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <div className="text-sm text-muted-foreground">My inquiries</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">
            {inquiries ?? 0}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-6">
        <h2 className="text-lg font-semibold tracking-tight">Quick start</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Add demo listings to make the website feel populated for testing and demos.
        </p>
        <div className="mt-4 max-w-xs">
          <SeedDemoButton />
        </div>
      </div>
    </div>
  );
}

