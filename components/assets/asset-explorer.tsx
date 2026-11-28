"use client";

import { useEffect, useRef } from "react";
import { ArrowDownRight, Database, LoaderCircle, RotateCw, SearchX } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
import { Panel } from "@/components/ui/panel";
import { liveDot, pillSurface } from "@/components/ui/pill";
import {
  CATEGORY_OPTIONS,
  DEFAULT_FILTERS,
  STATUS_COLORS,
  STATUS_OPTIONS,
  labelFor,
} from "@/lib/constants";
import { hasActiveFilters } from "@/lib/filters";
import type { Asset, AssetFilters } from "@/types/asset";
import { AssetEmptyState } from "./asset-empty-state";
import { AssetFilterControls } from "./asset-filters";

interface AssetExplorerProps {
  status: "loading" | "error" | "ready";
  datasetSize: number;
  results: Asset[];
  filters: AssetFilters;
  onFiltersChange: (filters: AssetFilters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
  className?: string;
}

function ExplorerEmptyState({
  status,
  datasetSize,
  onRetry,
}: Pick<AssetExplorerProps, "status" | "datasetSize" | "onRetry">) {
  if (status === "loading") {
    return (
      <AssetEmptyState
        icon={LoaderCircle}
        title="Loading geographic data…"
        description="Fetching the asset and zone GeoJSON files."
      />
    );
  }
  if (status === "error") {
    return (
      <AssetEmptyState
        icon={Database}
        title="Asset records unavailable"
        description="The GIS dataset failed to load."
        action={
          <Button type="button" data-size="sm" onClick={onRetry}>
            <RotateCw aria-hidden="true" />
            Retry
          </Button>
        }
      />
    );
  }
  if (datasetSize === 0) {
    return (
      <AssetEmptyState
        icon={Database}
        title="No assets in the dataset"
        description="The GeoJSON file loaded but contains no valid asset records."
      />
    );
  }
  return (
    <AssetEmptyState
      icon={SearchX}
      title="No assets match your filters."
      description="Try a different search or clear the filters."
    />
  );
}

export function AssetExplorer({
  status,
  datasetSize,
  results,
  filters,
  onFiltersChange,
  selectedId,
  onSelect,
  onRetry,
  className,
}: AssetExplorerProps) {
  const listRef = useRef<HTMLUListElement>(null);

  // Keeps a pick made on the map visible in the list.
  useEffect(() => {
    if (!selectedId) return;
    listRef.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <Panel
      id="assets"
      title="Asset Explorer"
      titleId="asset-explorer-heading"
      eyebrow="Inventory"
      className={className}
      aside={
        <p
          aria-live="polite"
          className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-xl ${pillSurface} px-3 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase tabular-nums`}
        >
          <span aria-hidden="true" className={liveDot} />
          <span>
            <span className="text-foreground">{results.length}</span>{" "}
            {results.length === 1 ? "result" : "results"}
          </span>
        </p>
      }
    >
      <div className="border-b border-white/[0.07] px-4 pb-4 sm:px-5 sm:pb-5">
        <AssetFilterControls
          filters={filters}
          hasActiveFilters={hasActiveFilters(filters)}
          onFiltersChange={onFiltersChange}
          onClear={() => onFiltersChange(DEFAULT_FILTERS)}
        />
      </div>
      {status === "ready" && results.length > 0 ? (
        /*
          Rows join vertically the way the header's pills join sideways: each row tucks its bottom
          edge under the next. The selected row is lifted so its accent outline shows whole.
        */
        <ul
          ref={listRef}
          className="grid max-h-[26rem] min-h-0 min-w-0 flex-1 grid-cols-1 content-start overflow-y-auto overscroll-contain px-3 pt-3 pb-4 [mask-image:linear-gradient(to_bottom,transparent,black_8px,black_calc(100%-14px),transparent)] sm:px-4 md:max-h-[22rem] lg:max-h-none"
        >
          {results.map((asset) => {
            const selected = asset.id === selectedId;
            return (
              <li
                key={asset.id}
                className={`relative -mt-2.5 min-w-0 first:mt-0 has-[:focus-visible]:z-20 ${selected ? "z-10" : ""}`}
              >
                <button
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => onSelect(asset.id)}
                  className={`group flex min-h-14 w-full items-center gap-3 rounded-[0.875rem] border px-4 pt-3 pb-[1.375rem] text-left text-sm shadow-[0_6px_14px_-8px_rgb(0_0_0/0.8)] transition-colors duration-150 in-[li:last-child]:pb-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? "border-accent/70 bg-selected"
                      : "border-white/15 bg-pill hover:border-white/35 hover:bg-pill-hover"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full ring-2 ring-black/30"
                    style={{ backgroundColor: STATUS_COLORS[asset.status] }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{asset.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      <span className="font-mono">{asset.id}</span> ·{" "}
                      {labelFor(CATEGORY_OPTIONS, asset.category)}
                    </span>
                  </span>
                  <span
                    className={`hidden shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[0.625rem] tracking-wider uppercase min-[400px]:inline ${
                      selected
                        ? "bg-accent/15 text-foreground"
                        : "bg-white/[0.06] text-muted-foreground"
                    }`}
                  >
                    {labelFor(STATUS_OPTIONS, asset.status)}
                  </span>
                  <ArrowDownRight
                    aria-hidden="true"
                    className={`size-3.5 shrink-0 text-accent transition-opacity ${
                      selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <ExplorerEmptyState status={status} datasetSize={datasetSize} onRetry={onRetry} />
      )}
    </Panel>
  );
}
