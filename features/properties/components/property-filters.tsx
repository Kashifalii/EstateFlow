"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

export function PropertyFilters({
  cities,
  types
}: {
  cities: string[];
  types: string[];
}) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [q, setQ] = useState(sp.get("q") ?? "");
  const [city, setCity] = useState(sp.get("city") ?? "");
  const [type, setType] = useState(sp.get("type") ?? "");
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") ?? "");

  const dq = useDebouncedValue(q, 350);
  const dcity = useDebouncedValue(city, 350);
  const dtype = useDebouncedValue(type, 350);
  const dmin = useDebouncedValue(minPrice, 350);
  const dmax = useDebouncedValue(maxPrice, 350);

  const nextQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (dq) params.set("q", dq);
    if (dcity) params.set("city", dcity);
    if (dtype) params.set("type", dtype);
    if (dmin) params.set("minPrice", dmin);
    if (dmax) params.set("maxPrice", dmax);
    return params.toString();
  }, [dq, dcity, dtype, dmin, dmax]);

  useEffect(() => {
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
      scroll: false
    });
  }, [nextQuery, pathname, router]);

  return (
    <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search title…"
        aria-label="Search"
      />
      <select
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="City"
        className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">All cities</option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        aria-label="Type"
        className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">All types</option>
        {types.map((t) => (
          <option key={t} value={t} className="capitalize">
            {t}
          </option>
        ))}
      </select>
      <Input
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
        placeholder="Min price…"
        inputMode="numeric"
        aria-label="Min price"
      />
      <Input
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        placeholder="Max price…"
        inputMode="numeric"
        aria-label="Max price"
      />
    </div>
  );
}

