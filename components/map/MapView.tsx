"use client";

import type { LocationPin } from "@/lib/types";
import { BASEMAP_STYLES } from "@/lib/types";
import { Search, X } from "lucide-react";
import maplibregl from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";
import { BasemapSwitcher } from "./BasemapSwitcher";
import { PinModal } from "./PinModal";

interface MapViewProps {
  pins: LocationPin[];
}

const PIN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36">
  <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
    <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.4)"/>
  </filter>
  <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#06b6d4" filter="url(#shadow)"/>
  <circle cx="14" cy="14" r="5" fill="white" opacity="0.9"/>
</svg>
`;

const PIN_SVG_ACTIVE = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36">
  <filter id="shadow-a" x="-50%" y="-50%" width="200%" height="200%">
    <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,0.5)"/>
  </filter>
  <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#0891b2" filter="url(#shadow-a)"/>
  <circle cx="14" cy="14" r="6" fill="white"/>
</svg>
`;

export function MapView({ pins }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const [selectedPin, setSelectedPin] = useState<LocationPin | null>(null);
  const [activeBasemap, setActiveBasemap] = useState(BASEMAP_STYLES[0].id);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPins = pins.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.businessName.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
    );
  });

  const handlePinClick = useCallback((pin: LocationPin) => {
    setSelectedPin((prev) => {
      if (prev) {
        const prevMarker = markersRef.current.get(prev.id);
        if (prevMarker) {
          prevMarker.getElement().innerHTML = PIN_SVG;
        }
      }
      const marker = markersRef.current.get(pin.id);
      if (marker) {
        marker.getElement().innerHTML = PIN_SVG_ACTIVE;
      }
      return pin;
    });
  }, []);

  const handleClose = useCallback(() => {
    setSelectedPin((prev) => {
      if (prev) {
        const marker = markersRef.current.get(prev.id);
        if (marker) {
          marker.getElement().innerHTML = PIN_SVG;
        }
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const markers = markersRef.current;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: BASEMAP_STYLES[0].url,
      center: [-98.5795, 39.8283],
      zoom: 4,
      attributionControl: false,
      transformRequest: (url) => {
        if (url.startsWith("https://tiles.openfreemap.org/")) {
          const path = url.slice("https://tiles.openfreemap.org/".length);
          return { url: `${window.location.origin}/api/tiles/${path}` };
        }
        return { url };
      },
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      "bottom-right",
    );
    map.addControl(new maplibregl.NavigationControl(), "bottom-right");

    map.on("error", (e) => {
      // Suppress style validation warnings from tile providers (null properties in style spec)
      if (e.error?.message?.includes("Expected value to be of type number"))
        return;
      console.error("[MapLibre]", e.error);
    });

    // Provide a 1x1 transparent fallback for sprite icons the style references but can't load
    map.on("styleimagemissing", (e) => {
      if (!map.hasImage(e.id)) {
        map.addImage(e.id, new ImageData(1, 1));
      }
    });

    mapRef.current = map;

    // Ensure MapLibre updates its canvas when the container resizes
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current!);

    return () => {
      ro.disconnect();
      markers.forEach((m) => m.remove());
      markers.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    const bounds = new maplibregl.LngLatBounds();
    let hasBounds = false;

    pins.forEach((pin) => {
      if (!isFinite(pin.lat) || !isFinite(pin.lng)) return;

      const el = document.createElement("button");
      el.className = "map-pin-btn";
      el.innerHTML = PIN_SVG;
      el.setAttribute(
        "aria-label",
        pin.businessName || pin.name || "Location pin",
      );

      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([pin.lng, pin.lat])
        .addTo(map);

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        handlePinClick(pin);
        map.easeTo({
          center: [pin.lng, pin.lat],
          zoom: Math.max(map.getZoom(), 12),
          duration: 500,
        });
      });

      markersRef.current.set(pin.id, marker);
      bounds.extend([pin.lng, pin.lat]);
      hasBounds = true;
    });

    if (hasBounds && pins.length > 0) {
      if (pins.length === 1) {
        map.easeTo({
          center: [pins[0].lng, pins[0].lat],
          zoom: 13,
          duration: 800,
        });
      } else {
        map.fitBounds(bounds, { padding: 80, maxZoom: 14, duration: 800 });
      }
    }
  }, [pins, handlePinClick]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const hiddenIds = new Set(
      pins
        .filter((p) => {
          if (!searchQuery) return false;
          const q = searchQuery.toLowerCase();
          return !(
            p.name.toLowerCase().includes(q) ||
            p.businessName.toLowerCase().includes(q) ||
            p.address.toLowerCase().includes(q)
          );
        })
        .map((p) => p.id),
    );

    markersRef.current.forEach((marker, id) => {
      const el = marker.getElement();
      el.style.display = hiddenIds.has(id) ? "none" : "flex";
    });
  }, [searchQuery, pins]);

  const handleBasemapChange = useCallback((url: string, id: string) => {
    mapRef.current?.setStyle(url);
    setActiveBasemap(id);
  }, []);

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />

      <div className="absolute top-4 left-4 right-4 flex items-center gap-3 z-10 pointer-events-none">
        <div className="relative flex-1 max-w-sm pointer-events-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 bg-slate-900/95 backdrop-blur text-white placeholder-slate-400 border border-slate-700 focus:border-cyan-500 rounded-xl text-sm outline-none transition-all shadow-lg"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {searchQuery && (
          <div className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 bg-slate-900/95 backdrop-blur rounded-xl border border-slate-700 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span className="text-slate-300 text-sm font-medium">
              {filteredPins.length} result{filteredPins.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <div className="absolute bottom-10 right-16 z-10">
        <BasemapSwitcher
          activeId={activeBasemap}
          onChange={handleBasemapChange}
        />
      </div>

      {selectedPin && <PinModal pin={selectedPin} onClose={handleClose} />}
    </div>
  );
}
