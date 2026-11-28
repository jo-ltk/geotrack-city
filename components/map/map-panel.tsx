"use client";

import { useCallback, useEffect, useState, type ReactNode, type Ref, type RefObject } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { LayerControls } from "@/components/layers/layer-controls";
import { STATUS_COLORS, STATUS_OPTIONS } from "@/lib/constants";
import type { Asset, LayerId, LayerVisibility, Zone } from "@/types/asset";
import { AssetMapLoader } from "./asset-map-loader";
import type { MapController } from "./map-controls";

interface MapPanelProps {
  status: "loading" | "error" | "ready";
  allAssets: Asset[];
  visibleAssets: Asset[];
  zones: Zone[];
  layers: LayerVisibility;
  onLayerChange: (id: LayerId, visible: boolean) => void;
  selectedAsset: Asset | null;
  focusRequest: number;
  onSelect: (id: string) => void;
  detailsRef: RefObject<HTMLElement | null>;
  ref?: Ref<HTMLElement>;
  className?: string;
}

interface MapButtonProps {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: ReactNode;
}

function MapButton({ label, disabled, onPress, children }: MapButtonProps) {
  return (
    <Tooltip type="label">
      <TooltipTrigger
        type="button"
        data-variant="ghost"
        data-size="icon"
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && onPress()}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="left" sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function MapPanel({
  status,
  allAssets,
  visibleAssets,
  zones,
  layers,
  onLayerChange,
  selectedAsset,
  focusRequest,
  onSelect,
  detailsRef,
  ref,
  className = "",
}: MapPanelProps) {
  const [map, setMap] = useState<MapController | null>(null);

  // The map is only rendered once the data is ready; start downloading Leaflet now so the two
  // requests run in parallel instead of one after the other.
  useEffect(() => {
    void import("./asset-map");
  }, []);

  const onMapReady = useCallback(
    (controller: MapController | null) => setMap(controller),
    [],
  );

  const summary =
    status === "ready"
      ? `${visibleAssets.length} of ${allAssets.length} assets on map`
      : status === "loading"
        ? "Loading…"
        : "Dataset unavailable";

  return (
    <section
      ref={ref}
      id="map"
      aria-labelledby="asset-map-heading"
      className={`terrain-loading relative isolate h-[min(68svh,52rem)] min-h-[24rem] min-w-0 overflow-hidden rounded-[1.5rem] border border-white/[0.08] lg:h-auto lg:min-h-0 lg:rounded-[2rem] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 z-10 p-2.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="glass pointer-events-auto min-w-0 rounded-2xl px-3.5 py-2.5 sm:px-4">
            <h2
              id="asset-map-heading"
              className="font-display text-[0.9375rem] leading-tight font-semibold"
            >
              Asset Map
            </h2>
            <p className="font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground">
              {summary}
            </p>
            <p className="sr-only">
              Press Tab to reach the markers, the arrow keys to move between them and Enter to
              select one. The Asset Explorer list also contains every asset.
            </p>
            <ul
              aria-label="Status legend"
              className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-white/10 pt-2"
            >
              {STATUS_OPTIONS.map((option) => (
                <li
                  key={option.value}
                  className="flex items-center gap-1.5 font-mono text-[0.625rem] tracking-[0.1em] text-white/85 uppercase"
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full ring-1 ring-black/40"
                    style={{ backgroundColor: STATUS_COLORS[option.value] }}
                  />
                  {option.label}
                </li>
              ))}
            </ul>
          </div>

          <div
            role="group"
            aria-label="Map controls"
            className="pointer-events-auto flex flex-col items-end gap-2"
          >
            <LayerControls
              visibility={layers}
              onVisibilityChange={onLayerChange}
            />
            <div className="glass flex flex-col gap-0.5 rounded-2xl p-1">
              <MapButton
                label="Zoom in"
                disabled={!map}
                onPress={() => map?.zoomIn()}
              >
                <Plus aria-hidden="true" />
              </MapButton>
              <MapButton
                label="Zoom out"
                disabled={!map}
                onPress={() => map?.zoomOut()}
              >
                <Minus aria-hidden="true" />
              </MapButton>
              <span aria-hidden="true" className="mx-2 h-px bg-white/10" />
              <MapButton
                label="Fit all assets"
                disabled={!map}
                onPress={() => map?.fitAll()}
              >
                <Maximize aria-hidden="true" />
              </MapButton>
            </div>
          </div>
        </div>
      </div>

      {status === "ready" ? (
        <AssetMapLoader
          allAssets={allAssets}
          visibleAssets={visibleAssets}
          zones={zones}
          showZones={layers["zone-boundaries"]}
          selectedAsset={selectedAsset}
          focusRequest={focusRequest}
          detailsRef={detailsRef}
          onSelect={onSelect}
          onMapReady={onMapReady}
        />
      ) : (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center p-6"
        >
          {status === "loading" && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-transparent via-accent/10 to-transparent motion-safe:animate-[sweep_2.4s_ease-in-out_infinite]"
            />
          )}
          <div className="glass relative max-w-xs rounded-2xl px-5 py-4 text-center">
            <p className="eyebrow mb-1.5">
              {status === "loading" ? "Loading terrain" : "Map unavailable"}
            </p>
            <p className="text-sm font-medium">
              {status === "loading"
                ? "Loading geographic data..."
                : "Unable to load GIS dataset."}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {status === "loading"
                ? "Fetching assets and zones."
                : "The map cannot be displayed without the dataset."}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
