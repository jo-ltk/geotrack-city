"use client";

import { useMemo, useRef, useState } from "react";
import { AssetDetails } from "@/components/assets/asset-details";
import { AssetExplorer } from "@/components/assets/asset-explorer";
import { AppHeader } from "@/components/layout/app-header";
import { MapPanel } from "@/components/map/map-panel";
import { useGeoData } from "@/hooks/use-geo-data";
import { DEFAULT_FILTERS, DEFAULT_LAYER_VISIBILITY } from "@/lib/constants";
import { calculateTotals } from "@/lib/data";
import { filterAssets, isShownOnMap, matchesFilters, visibleOnMap } from "@/lib/filters";
import type { Asset, AssetFilters, LayerId, LayerVisibility, Zone } from "@/types/asset";
import { ContourLines } from "./contour-lines";
import { DashboardHeading } from "./dashboard-heading";
import { DataNotice } from "./data-notice";
import { MetricsGrid } from "./metrics-grid";

const NO_ASSETS: Asset[] = [];
const NO_ZONES: Zone[] = [];

/*
  `request` increases on every pick, even of the asset that is already selected, so the map can
  re-centre on a repeated pick without comparing ids.
*/
interface Selection {
  id: string;
  request: number;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Dashboard() {
  const [data, retry] = useGeoData();
  const assets = data.status === "ready" ? data.assets : NO_ASSETS;
  const zones = data.status === "ready" ? data.zones : NO_ZONES;

  const [filters, setFilters] = useState<AssetFilters>(DEFAULT_FILTERS);
  const [layers, setLayers] = useState<LayerVisibility>(DEFAULT_LAYER_VISIBILITY);
  const [selection, setSelection] = useState<Selection | null>(null);

  const mapRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLElement>(null);

  const totals = useMemo(
    () => (data.status === "ready" ? calculateTotals(assets) : null),
    [data.status, assets],
  );
  const results = useMemo(() => filterAssets(assets, filters), [assets, filters]);
  const mapAssets = useMemo(() => visibleOnMap(results, layers), [results, layers]);
  const selectedAsset = assets.find((asset) => asset.id === selection?.id) ?? null;

  // A selection is dropped as soon as filters or layers hide its asset.
  function keepSelectionIfShown(nextFilters: AssetFilters, nextLayers: LayerVisibility) {
    if (selectedAsset && !isShownOnMap(selectedAsset, nextFilters, nextLayers)) {
      setSelection(null);
    }
  }

  function handleFiltersChange(next: AssetFilters) {
    setFilters(next);
    keepSelectionIfShown(next, layers);
  }

  function handleLayerChange(id: LayerId, visible: boolean) {
    const next = { ...layers, [id]: visible };
    setLayers(next);
    keepSelectionIfShown(filters, next);
  }

  // Layers hide markers, not list rows, so picking a row turns its category layer back on.
  function selectAsset(id: string) {
    const asset = assets.find((a) => a.id === id);
    if (!asset) return;
    if (!layers[asset.category]) setLayers((current) => ({ ...current, [asset.category]: true }));
    setSelection((current) => ({ id, request: (current?.request ?? 0) + 1 }));
  }

  // Below lg the details card sits between the map and the list, so bring it into view.
  function handleListSelect(id: string) {
    selectAsset(id);
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    requestAnimationFrame(() =>
      detailsRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "nearest",
      }),
    );
  }

  function showOnMap() {
    mapRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  }

  // The header's critical list: clear filters that would hide the asset, then select it.
  function selectFromHeader(id: string) {
    const asset = assets.find((a) => a.id === id);
    if (asset && !matchesFilters(asset, filters)) setFilters(DEFAULT_FILTERS);
    selectAsset(id);
    showOnMap();
  }

  return (
    <>
      <AppHeader data={data} onSelectAsset={selectFromHeader} />
      <main className="flex w-full flex-1 flex-col">
        <section
          id="overview"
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
            <DataNotice data={data} onRetry={retry} />
            <MetricsGrid totals={totals} loading={data.status === "loading"} />
          </div>
        </section>

        <div className="page-container py-4 sm:py-8">
          <div
            style={{ animationDelay: "420ms" }}
            className="terrain-workspace animate-rise grid grid-cols-1 gap-2 rounded-[1.75rem] p-2 sm:gap-3 sm:rounded-[2.5rem] sm:p-3 lg:h-[clamp(40rem,calc(100svh-var(--header-height)-4rem),62rem)] lg:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)] lg:grid-rows-1 xl:grid-cols-[minmax(0,1fr)_28rem]"
          >
            <MapPanel
              ref={mapRef}
              detailsRef={detailsRef}
              className="lg:col-start-1 lg:row-start-1"
              status={data.status}
              allAssets={assets}
              visibleAssets={mapAssets}
              zones={zones}
              layers={layers}
              onLayerChange={handleLayerChange}
              selectedAsset={selectedAsset}
              focusRequest={selection?.request ?? 0}
              onSelect={selectAsset}
            />
            {/* Below lg it sits under the map; from lg it floats along the map's bottom edge. */}
            <AssetDetails
              ref={detailsRef}
              asset={selectedAsset}
              onShowOnMap={showOnMap}
              className="lg:glass relative z-20 lg:col-start-1 lg:row-start-1 lg:m-4 lg:mb-8 lg:max-h-[min(21rem,60%)] lg:w-[min(48rem,calc(100%-2rem))] lg:self-end lg:justify-self-start lg:rounded-[1.5rem]"
            />
            <AssetExplorer
              status={data.status}
              datasetSize={assets.length}
              results={results}
              filters={filters}
              onFiltersChange={handleFiltersChange}
              selectedId={selectedAsset?.id ?? null}
              onSelect={handleListSelect}
              onRetry={retry}
              className="lg:col-start-2 lg:row-start-1"
            />
          </div>
        </div>
      </main>
    </>
  );
}
