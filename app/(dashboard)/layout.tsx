import { requireRole } from "@/auth/server";
import { DashboardNav } from "@/components/shell/dashboard-nav";
import { signOutAction } from "@/features/auth/actions";

export default async function DashboardLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const { role } = await requireRole("user");

  return (
    <div className="min-h-dvh">
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <div className="text-sm font-semibold tracking-tight">Dashboard</div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <aside className="rounded-2xl border bg-card p-3">
          <DashboardNav role={role} />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

