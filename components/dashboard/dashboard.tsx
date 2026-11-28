"use client";

import { ContourLines } from "./contour-lines";
import { useEffect, useMemo, useRef, useState } from "react";
import { AssetDetails } from "@/components/assets/asset-details";
import { AssetExplorer } from "@/components/assets/asset-explorer";
import { MapPanel } from "@/components/map/map-panel";
import { useGeoData } from "@/hooks/use-geo-data";
import {
  DEFAULT_FILTERS,
  DEFAULT_LAYER_VISIBILITY,
  EMPTY_TOTALS,
} from "@/lib/constants";
import { calculateTotals } from "@/lib/data";
import { filterAssets, visibleOnMap } from "@/lib/filters";
import { onAssetFocusRequest } from "@/lib/focus-asset";
import type {
  Asset,
  AssetFilters,
  LayerId,
  LayerVisibility,
} from "@/types/asset";
import { DashboardHeading } from "./dashboard-heading";
import { MetricsGrid } from "./metrics-grid";

const NO_ASSETS: Asset[] = [];

export function Dashboard() {
  const data = useGeoData();
  const assets = data.status === "ready" ? data.assets : NO_ASSETS;
  const zones = data.status === "ready" ? data.zones : [];

  const [filters, setFilters] = useState<AssetFilters>(DEFAULT_FILTERS);
  const [layers, setLayers] = useState<LayerVisibility>(
    DEFAULT_LAYER_VISIBILITY,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const totals = useMemo(
    () => (data.status === "ready" ? calculateTotals(assets) : EMPTY_TOTALS),
    [data.status, assets],
  );
  const results = useMemo(
    () => filterAssets(assets, filters),
    [assets, filters],
  );
  const mapAssets = useMemo(
    () => visibleOnMap(results, layers),
    [results, layers],
  );

  // A selection only survives while its asset is still shown on the map.
  const selectedAsset =
    mapAssets.find((asset) => asset.id === selectedId) ?? null;

  function handleFiltersChange(next: AssetFilters) {
    setFilters(next);
    const stillShown = filterAssets(assets, next).some(
      (asset) => asset.id === selectedId,
    );
    if (!stillShown) setSelectedId(null);
  }

  function handleLayerChange(id: LayerId, visible: boolean) {
    setLayers((current) => ({ ...current, [id]: visible }));
    if (!visible && selectedAsset?.category === id) setSelectedId(null);
  }

  // Layers hide markers, not list rows, so a list pick may need its layer back.
  function handleSelect(id: string) {
    const asset = assets.find((a) => a.id === id);
    if (!asset) return;
    if (!layers[asset.category]) {
      setLayers((current) => ({ ...current, [asset.category]: true }));
    }
    setSelectedId(id);
  }

  const smooth = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  // Below lg the list sits under the map and the details card, so bring the card into view for the pick.
  function handleListSelect(id: string) {
    handleSelect(id);
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    requestAnimationFrame(() =>
      document
        .getElementById("asset-details-heading")
        ?.closest("section")
        ?.scrollIntoView({ behavior: smooth(), block: "nearest" }),
    );
  }

  function showOnMap() {
    document
      .getElementById("map")
      ?.scrollIntoView({ behavior: smooth(), block: "center" });
  }

  // The header's critical radar asks for an asset: clear filters that hide it, select it, show the map.
  function focusFromHeader(id: string) {
    if (!filterAssets(assets, filters).some((asset) => asset.id === id)) {
      setFilters(DEFAULT_FILTERS);
    }
    handleSelect(id);
    showOnMap();
  }
  const focusRef = useRef(focusFromHeader);
  useEffect(() => {
    focusRef.current = focusFromHeader;
  });
  useEffect(() => onAssetFocusRequest((id) => focusRef.current(id)), []);

  const loading = data.status === "loading";

  return (
    <>
      <section
        aria-labelledby="dashboard-title"
        className="terrain-hero -mt-(--header-height) rounded-b-[2rem] pt-(--header-height) sm:rounded-b-[3.5rem]"
      >
        <ContourLines />
        <div aria-hidden="true" className="hero-glass" />
        <div className="page-container space-y-8 pt-8 pb-8 sm:space-y-10 sm:pt-14 sm:pb-12">
          <DashboardHeading
            assetCount={data.status === "ready" ? assets.length : null}
            zoneCount={data.status === "ready" ? zones.length : null}
          />
          <MetricsGrid totals={totals} loading={loading} />
        </div>
      </section>

      <div className="page-container py-4 sm:py-8">
        <div
          style={{ animationDelay: "420ms" }}
          className="terrain-workspace animate-rise grid grid-cols-1 gap-2 rounded-[1.75rem] p-2 sm:gap-3 sm:rounded-[2.5rem] sm:p-3 lg:h-[clamp(40rem,calc(100svh-var(--header-height)-4rem),62rem)] lg:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)] lg:grid-rows-1 xl:grid-cols-[minmax(0,1fr)_28rem]"
        >
          <MapPanel
            className="lg:col-start-1 lg:row-start-1"
            status={data.status}
            allAssets={assets}
            visibleAssets={mapAssets}
            zones={zones}
            layers={layers}
            onLayerChange={handleLayerChange}
            selectedAsset={selectedAsset}
            onSelect={handleSelect}
          />
          {/* Sits under the map on small screens; from lg it floats as a bar along the map's bottom edge. */}
          <AssetDetails
            asset={selectedAsset}
            onShowOnMap={showOnMap}
            className="lg:glass relative z-20 lg:col-start-1 lg:row-start-1 lg:m-4 lg:mb-8 lg:max-h-[min(21rem,60%)] lg:w-[min(48rem,calc(100%-2rem))] lg:self-end lg:justify-self-start lg:rounded-[1.5rem]"
          />
          <AssetExplorer
            status={data.status}
            results={results}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            selectedId={selectedAsset?.id ?? null}
            onSelect={handleListSelect}
            className="lg:col-start-2 lg:row-start-1"
          />
        </div>
      </div>
    </>
  );
}
