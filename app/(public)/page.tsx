import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/features/properties/components/property-card";
import { searchProperties } from "@/features/properties/queries";

const categories = [
  {
    title: "Family Houses",
    description: "Comfortable multi-bedroom homes in premium communities.",
    href: "/properties?type=house"
  },
  {
    title: "Apartments",
    description: "City-centric apartments near schools, offices, and amenities.",
    href: "/properties?type=apartment"
  },
  {
    title: "Plots & Land",
    description: "Residential and commercial plots for long-term investment.",
    href: "/properties?type=plot"
  }
] as const;

export default async function LandingPage() {
  const featured = await searchProperties({}).catch(() => []);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-14 px-4 py-12">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            AI-powered real estate platform
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Find the right property faster with AI recommendations and a smart
            assistant.
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-sm text-muted-foreground sm:text-base">
            EstateFlow blends performant search, map exploration, agent
            workflows, and an AI assistant to streamline discovery and lead
            capture.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/properties">Browse listings</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/ai-assistant">Ask the AI</Link>
            </Button>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted">
          <Image
            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80"
            alt="Modern home exterior"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>

      <section className="grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-3">
        <div>
          <div className="text-2xl font-semibold tabular-nums">
            {featured.length || "50+"}
          </div>
          <p className="text-sm text-muted-foreground">Active listings</p>
        </div>
        <div>
          <div className="text-2xl font-semibold">AI Assistant</div>
          <p className="text-sm text-muted-foreground">
            Property guidance, pricing context, and lead capture prompts.
          </p>
        </div>
        <div>
          <div className="text-2xl font-semibold">Map + Filters</div>
          <p className="text-sm text-muted-foreground">
            Explore properties visually by city, type, and budget.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Explore by property type
            </h2>
            <p className="text-sm text-muted-foreground">
              Jump to common categories with curated filters.
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="rounded-2xl border bg-card p-5 transition-colors hover:bg-muted/30"
            >
              <h3 className="text-base font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Featured listings
            </h2>
            <p className="text-sm text-muted-foreground">
              Handpicked options from recent published properties.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/properties">View all listings</Link>
          </Button>
        </div>
        {featured.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
            No published listings yet. Add demo listings from your dashboard to populate this section.
          </div>
        )}
      </section>
    </main>
  );
}

