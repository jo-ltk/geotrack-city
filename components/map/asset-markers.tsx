"use client";

import { useEffect, useRef } from "react";
import type { CircleMarker as LeafletCircleMarker } from "leaflet";
import { CircleMarker, Pane, Popup } from "react-leaflet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { STATUS_COLORS, STATUS_OPTIONS, labelFor } from "@/lib/constants";
import { toLatLng } from "@/lib/geo-utils";
import type { Asset } from "@/types/asset";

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
  const touch = useMediaQuery("(pointer: coarse)");
  const markers = useRef(new Map<string, LeafletCircleMarker>());

  useEffect(() => {
    if (!selectedId) return;
    const marker = markers.current.get(selectedId);
    marker?.bringToFront();
    marker?.openPopup();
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
              add: (event) => event.target.getElement()?.setAttribute("data-asset-id", asset.id),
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
