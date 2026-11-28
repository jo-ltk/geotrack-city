"use client";

import { useEffect, useRef } from "react";
import type { CircleMarker as LeafletCircleMarker, Map as LeafletMap } from "leaflet";
import { CircleMarker, Pane, Popup, useMap } from "react-leaflet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { STATUS_COLORS, STATUS_OPTIONS, labelFor } from "@/lib/constants";
import { toLatLng } from "@/lib/geo-utils";
import type { Asset } from "@/types/asset";

const NEXT_KEYS = ["ArrowRight", "ArrowDown"];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp"];

/*
  Leaflet draws circle markers as SVG paths, which the keyboard can't reach. This turns each one
  into a button: Enter or Space fires the marker's own click handler (so mouse, touch and keyboard
  select the same way), the arrow keys move to the next or previous marker, and a focused marker
  is panned into view.
*/
function makeKeyboardAccessible(
  marker: LeafletCircleMarker,
  asset: Asset,
  map: LeafletMap,
  onArrow: (id: string, step: 1 | -1) => void,
  isTabStop: boolean,
) {
  const element = marker.getElement();
  if (!(element instanceof SVGElement)) return;
  element.setAttribute("data-asset-id", asset.id);
  element.setAttribute("tabindex", isTabStop ? "0" : "-1");
  element.setAttribute("role", "button");
  element.setAttribute(
    "aria-label",
    `${asset.name}, ${asset.id}, ${labelFor(STATUS_OPTIONS, asset.status)}`,
  );
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      marker.fire("click");
    } else if (NEXT_KEYS.includes(event.key) || PREVIOUS_KEYS.includes(event.key)) {
      event.preventDefault();
      onArrow(asset.id, NEXT_KEYS.includes(event.key) ? 1 : -1);
    }
  });
  element.addEventListener("focus", () => {
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.panInside(marker.getLatLng(), { padding: [64, 64], animate });
  });
}

interface AssetMarkersProps {
  assets: Asset[];
  selectedId: string | null;
  focusRequest: number;
  onSelect: (id: string) => void;
}

export function AssetMarkers({
  assets,
  selectedId,
  focusRequest,
  onSelect,
}: AssetMarkersProps) {
  const map = useMap();
  const touch = useMediaQuery("(pointer: coarse)");
  const markers = useRef(new Map<string, LeafletCircleMarker>());
  const order = useRef<string[]>([]);
  const tabStop = useRef<string | null>(null);

  /*
    All markers share one tab stop (the selected marker, or else the first), like a toolbar, so
    keyboard users don't have to press Tab 40 times to get past the map. Arrow keys move between
    markers in the same order as the Asset Explorer list. Markers can be added to the map after
    this runs (the Pane renders its children a pass later), so each one also reads tabStop when
    it is added.
  */
  useEffect(() => {
    order.current = assets.map((asset) => asset.id);
    tabStop.current = assets.some((asset) => asset.id === selectedId)
      ? selectedId
      : (assets[0]?.id ?? null);
    for (const [id, marker] of markers.current) {
      marker.getElement()?.setAttribute("tabindex", id === tabStop.current ? "0" : "-1");
    }
  }, [assets, selectedId]);

  // Reads only refs, so the copy Leaflet keeps from when the marker was added never goes stale.
  function focusNeighbour(fromId: string, step: 1 | -1) {
    const ids = order.current;
    const nextId = ids[(ids.indexOf(fromId) + step + ids.length) % ids.length];
    const element = markers.current.get(nextId)?.getElement();
    if (element instanceof SVGElement) element.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!selectedId) return;
    const marker = markers.current.get(selectedId);
    if (!marker) return;
    // bringToFront re-appends the SVG path, which drops keyboard focus; put it back.
    const element = marker.getElement();
    const hadFocus = element !== undefined && element === document.activeElement;
    marker.bringToFront();
    if (hadFocus && element instanceof SVGElement) element.focus({ preventScroll: true });
    marker.openPopup();
  }, [selectedId, focusRequest]);

  const selectedAsset = assets.find((asset) => asset.id === selectedId);

  return (
    <Pane name="assets" style={{ zIndex: 450 }}>
      {selectedAsset && (
        <CircleMarker
          key={`pulse-${selectedAsset.id}`}
          pane="assets"
          center={toLatLng(selectedAsset.coordinates)}
          radius={12}
          interactive={false}
          className="asset-marker-pulse"
          pathOptions={{
            color: STATUS_COLORS[selectedAsset.status],
            weight: 2,
            fill: false,
          }}
        />
      )}
      {touch &&
        assets.map((asset) => (
          <CircleMarker
            key={`hit-${asset.id}`}
            pane="assets"
            center={toLatLng(asset.coordinates)}
            radius={22}
            className="asset-marker-hit"
            pathOptions={{ stroke: false, fillOpacity: 0, fill: true }}
            eventHandlers={{ click: () => onSelect(asset.id) }}
          />
        ))}
      {assets.map((asset) => {
        const selected = asset.id === selectedId;
        return (
          <CircleMarker
            key={asset.id}
            pane="assets"
            ref={(marker) => {
              if (marker) markers.current.set(asset.id, marker);
              else markers.current.delete(asset.id);
            }}
            center={toLatLng(asset.coordinates)}
            radius={selected ? 12 : 8}
            className="asset-marker"
            pathOptions={{
              color: selected ? "#ffffff" : "#141414",
              weight: selected ? 3 : 1.5,
              fillColor: STATUS_COLORS[asset.status],
              fillOpacity: 1,
            }}
            eventHandlers={{
              click: () => onSelect(asset.id),
              add: (event) =>
                makeKeyboardAccessible(
                  event.target,
                  asset,
                  map,
                  focusNeighbour,
                  tabStop.current === asset.id,
                ),
            }}
          >
            {/* Kept short: the details card shows the full record at every width. */}
            <Popup pane="popupPane" autoPan={false} maxWidth={240} minWidth={0}>
              <p className="asset-popup-title">{asset.name}</p>
              <p className="asset-popup-meta">
                <span className="font-mono">{asset.id}</span> ·{" "}
                {labelFor(STATUS_OPTIONS, asset.status)}
              </p>
            </Popup>
          </CircleMarker>
        );
      })}
    </Pane>
  );
}
