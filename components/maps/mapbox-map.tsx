"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Marker = {
  id: string;
  lat: number;
  lng: number;
  label?: string;
};

export function MapboxMap({
  markers,
  selectedId,
  onSelect
}: {
  markers: Marker[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const mapRef = useRef<L.Map | null>(null);
  const elRef = useRef<HTMLDivElement | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  const center = useMemo(() => {
    const first = markers[0];
    return first ? ([first.lng, first.lat] as const) : ([67.0011, 24.8607] as const); // fallback
  }, [markers]);

  useEffect(() => {
    if (!elRef.current) return;
    if (mapRef.current) return;
    const markersMap = markersRef.current;

    const map = L.map(elRef.current, {
      center: [center[1], center[0]],
      zoom: 10,
      zoomControl: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersMap.clear();
    };
  }, [center]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // cleanup removed markers
    for (const [id, m] of markersRef.current.entries()) {
      if (!markers.some((x) => x.id === id)) {
        m.remove();
        markersRef.current.delete(id);
      }
    }

    for (const marker of markers) {
      if (markersRef.current.has(marker.id)) continue;
      const icon = L.divIcon({
        className: "",
        html: "<div class='h-3 w-3 rounded-full border border-black/20 bg-black shadow-sm'></div>",
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      });

      const m = L.marker([marker.lat, marker.lng], { icon }).addTo(map);
      m.bindTooltip(marker.label ?? "Property", { direction: "top", offset: [0, -8] });
      m.on("click", () => onSelect?.(marker.id));
      markersRef.current.set(marker.id, m);
    }
  }, [markers, onSelect]);

  useEffect(() => {
    for (const [id, m] of markersRef.current.entries()) {
      const el = m.getElement()?.querySelector("div");
      if (!el) continue;
      if (id === selectedId) {
        el.classList.add("ring-4", "ring-ring");
      } else {
        el.classList.remove("ring-4", "ring-ring");
      }
    }
  }, [selectedId]);

  return (
    <div
      ref={elRef}
      className="h-[420px] w-full overflow-hidden rounded-2xl border bg-muted"
    />
  );
}

