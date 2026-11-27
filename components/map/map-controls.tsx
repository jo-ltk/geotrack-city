"use client";

import { useEffect } from "react";
import type { LatLngBounds } from "leaflet";
import { useMap } from "react-leaflet";

export interface MapController {
  zoomIn: () => void;
  zoomOut: () => void;
  fitAll: () => void;
}

interface MapControlsProps {
  bounds: LatLngBounds;
  padding: [number, number];
  onMapReady: (controller: MapController | null) => void;
}

// Hands the panel a controller so its floating buttons can drive the Leaflet instance.
export function MapControls({ bounds, padding, onMapReady }: MapControlsProps) {
  const map = useMap();
  useEffect(() => {
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    onMapReady({
      zoomIn: () => map.zoomIn(1, { animate }),
      zoomOut: () => map.zoomOut(1, { animate }),
      fitAll: () => map.flyToBounds(bounds, { padding, animate, duration: 0.8 }),
    });
    return () => onMapReady(null);
  }, [map, bounds, padding, onMapReady]);
  return null;
}
