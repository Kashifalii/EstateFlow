import Link from "next/link";
import { Building2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/supabase/server";

export async function SiteHeader() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          <span className="text-sm font-semibold tracking-tight">
            EstateFlow
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/properties">Listings</Link>
          </Button>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/ai-assistant" className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              AI Assistant
            </Link>
          </Button>
          {user ? (
            <Button asChild>
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/auth/sign-in">Sign in</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}

