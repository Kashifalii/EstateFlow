"use client";

import { useMemo, useState } from "react";
import { MapboxMap } from "@/components/maps/mapbox-map";
import type { PropertyListItem } from "@/features/properties/types";

export function PropertyMap({ properties }: { properties: PropertyListItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const markers = useMemo(
    () =>
      properties
        .filter((p) => typeof p.lat === "number" && typeof p.lng === "number")
        .map((p) => ({
          id: p.id,
          lat: p.lat as number,
          lng: p.lng as number,
          label: p.title
        })),
    [properties]
  );

  if (!markers.length) return null;

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">Map view</div>
      <MapboxMap markers={markers} selectedId={selectedId} onSelect={setSelectedId} />
      <p className="text-xs text-muted-foreground">
        Tip: add lat/lng to properties to enable map pins.
      </p>
    </div>
  );
}

