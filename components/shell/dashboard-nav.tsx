"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Home, Heart, PlusSquare, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/properties", label: "My Listings", icon: Home },
  { href: "/dashboard/favorites", label: "Favorites", icon: Heart },
  { href: "/dashboard/properties/new", label: "New Listing", icon: PlusSquare },
  { href: "/dashboard/admin", label: "Admin", icon: Shield }
] as const;

export function DashboardNav({ role }: { role: "user" | "agent" | "admin" }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items
        .filter((i) => (i.href === "/dashboard/admin" ? role === "admin" : true))
        .map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
              "transition-colors",
              pathname === i.href && "bg-muted text-foreground"
            )}
          >
            <i.icon className="h-4 w-4" />
            {i.label}
          </Link>
        ))}
    </nav>
  );
}

