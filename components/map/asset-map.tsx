"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState, type RefObject } from "react";
import { latLngBounds, type Map as LeafletMap } from "leaflet";
import { MapContainer, ScaleControl, TileLayer, useMap } from "react-leaflet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { toLatLng } from "@/lib/geo-utils";
import type { Asset, Zone } from "@/types/asset";
import { AssetMarkers } from "./asset-markers";
import { MapControls, type MapController } from "./map-controls";
import { ZoneLayers } from "./zone-layers";

export interface AssetMapProps {
  allAssets: Asset[];
  visibleAssets: Asset[];
  zones: Zone[];
  showZones: boolean;
  selectedAsset: Asset | null;
  focusRequest: number;
  detailsRef: RefObject<HTMLElement | null>;
  onSelect: (id: string) => void;
  onMapReady: (controller: MapController | null) => void;
}

const BOUNDS_PADDING: [number, number] = [32, 32];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// How far the details card covers the map's bottom edge: from lg it floats over the map.
function coveredBottom(map: LeafletMap, details: HTMLElement | null) {
  if (!details) return 0;
  const card = details.getBoundingClientRect();
  const box = map.getContainer().getBoundingClientRect();
  const overlaps =
    card.left < box.right && card.right > box.left && card.top < box.bottom && card.bottom > box.top;
  return overlaps ? Math.max(0, box.bottom - card.top) : 0;
}

interface FlyToSelectedProps {
  asset: Asset | null;
  request: number;
  detailsRef: RefObject<HTMLElement | null>;
}

// Runs on every selection request, so picking the selected asset again re-centres it.
function FlyToSelected({ asset, request, detailsRef }: FlyToSelectedProps) {
  const map = useMap();
  const lng = asset?.coordinates[0];
  const lat = asset?.coordinates[1];
  useEffect(() => {
    if (lng === undefined || lat === undefined) return;
    const zoom = Math.max(map.getZoom(), 14);
    // Park the marker in the lower part of the uncovered map so its popup opens above it,
    // clear of the legend card and the details card.
    const height = map.getSize().y;
    const free = height - coveredBottom(map, detailsRef.current);
    const markerY = Math.max(Math.min(free * 0.75, free - 56), 140);
    const point = map.project([lat, lng], zoom).add([0, height / 2 - markerY]);
    const center = map.unproject(point, zoom);
    if (prefersReducedMotion()) map.setView(center, zoom, { animate: false });
    else map.flyTo(center, zoom, { duration: 0.8 });
  }, [map, lng, lat, request, detailsRef]);
  return null;
}

// Leaflet only listens to window resizes; panels opening, rotation and the lg layout switch resize the container alone.
function ResizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => map.invalidateSize({ animate: false }));
    });
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [map]);
  return null;
}

// On touch screens one finger scrolls the page and two fingers move or zoom the map, so the map never traps a scroll.
function TouchGestureHint() {
  const map = useMap();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const container = map.getContainer();
    let timer = 0;
    let startY = 0;
    let startX = 0;
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const dx = Math.abs(e.touches[0].clientX - startX);
      const dy = Math.abs(e.touches[0].clientY - startY);
      if (dx < 12 && dy < 12) return;
      setVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), 1400);
    };
    container.addEventListener("touchstart", onStart, { passive: true });
    container.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      window.clearTimeout(timer);
      container.removeEventListener("touchstart", onStart);
      container.removeEventListener("touchmove", onMove);
    };
  }, [map]);
  return (
    <div
      role="status"
      className={`pointer-events-none absolute inset-0 z-[1000] grid place-items-center transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <p className="glass eyebrow rounded-full px-4 py-2 text-center">
        {visible ? "Use two fingers to move the map" : ""}
      </p>
    </div>
  );
}

export default function AssetMap({
  allAssets,
  visibleAssets,
  zones,
  showZones,
  selectedAsset,
  focusRequest,
  detailsRef,
  onSelect,
  onMapReady,
}: AssetMapProps) {
  const touch = useMediaQuery("(pointer: coarse)");
  const bounds = useMemo(
    () =>
      latLngBounds([
        ...allAssets.map((a) => toLatLng(a.coordinates)),
        ...zones.flatMap((z) => z.rings.flat().map(toLatLng)),
      ]),
    [allAssets, zones],
  );

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: BOUNDS_PADDING }}
      zoomControl={false}
      dragging={!touch}
      className="animate-fade absolute inset-0 isolate bg-transparent [container-type:inline-size]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {showZones && <ZoneLayers zones={zones} />}
      <AssetMarkers
        assets={visibleAssets}
        selectedId={selectedAsset?.id ?? null}
        focusRequest={focusRequest}
        onSelect={onSelect}
      />
      <FlyToSelected asset={selectedAsset} request={focusRequest} detailsRef={detailsRef} />
      <ResizeWatcher />
      {touch && <TouchGestureHint />}
      <ScaleControl position="bottomright" imperial={false} />
      <MapControls
        bounds={bounds}
        padding={BOUNDS_PADDING}
        onMapReady={onMapReady}
      />
    </MapContainer>
  );
}
