"use client";

import { useEffect, useRef } from "react";
import { SearchX } from "lucide-react";
import { Panel } from "@/components/ui/panel";
import {
  CATEGORY_OPTIONS,
  DEFAULT_FILTERS,
  STATUS_COLORS,
  STATUS_OPTIONS,
  labelFor,
} from "@/lib/constants";
import { isDefaultFilters } from "@/lib/filters";
import type { Asset, AssetFilters } from "@/types/asset";
import { AssetEmptyState } from "./asset-empty-state";
import { AssetFilterControls } from "./asset-filters";

interface AssetExplorerProps {
  status: "loading" | "error" | "ready";
  results: Asset[];
  filters: AssetFilters;
  onFiltersChange: (filters: AssetFilters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  className?: string;
}

export function AssetExplorer({
  status,
  results,
  filters,
  onFiltersChange,
  selectedId,
  onSelect,
  className,
}: AssetExplorerProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const hasActiveFilters = !isDefaultFilters(filters, DEFAULT_FILTERS);

  useEffect(() => {
    if (!selectedId) return;
    listRef.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <Panel
      title="Asset Explorer"
      titleId="asset-explorer-heading"
      eyebrow="Inventory"
      className={className}
      aside={
        <p
          aria-live="polite"
          className="shrink-0 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase tabular-nums"
        >
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
      }
    >
      <div className="border-b border-white/[0.07] px-4 pb-4 sm:px-5 sm:pb-5">
        <AssetFilterControls
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          onFiltersChange={onFiltersChange}
          onClear={() => onFiltersChange(DEFAULT_FILTERS)}
        />
      </div>
      {status === "ready" && results.length > 0 ? (
        <ul
          ref={listRef}
          className="grid max-h-[26rem] min-h-0 flex-1 content-start gap-0.5 overflow-y-auto overscroll-contain p-2 [mask-image:linear-gradient(to_bottom,transparent,black_8px,black_calc(100%-14px),transparent)] md:max-h-[22rem] md:grid-cols-2 md:gap-x-2 lg:max-h-none lg:grid-cols-1 lg:gap-x-0"
        >
          {results.map((asset) => {
            const selected = asset.id === selectedId;
            return (
              <li key={asset.id}>
                <button
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => onSelect(asset.id)}
                  className={`group flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-[background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? "bg-accent/12 shadow-[inset_0_0_0_1px] shadow-accent/70"
                      : "hover:bg-white/[0.05]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full ring-2 ring-black/30"
                    style={{ backgroundColor: STATUS_COLORS[asset.status] }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {asset.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      <span className="font-mono">{asset.id}</span> ·{" "}
                      {labelFor(CATEGORY_OPTIONS, asset.category)}
                    </span>
                  </span>
                  <span
                    className={`hidden shrink-0 text-xs min-[400px]:inline ${selected ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {labelFor(STATUS_OPTIONS, asset.status)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : status === "loading" ? (
        <AssetEmptyState
          icon={SearchX}
          title="Loading geographic data..."
          description="Fetching the GIS dataset."
        />
      ) : status === "error" ? (
        <AssetEmptyState
          icon={SearchX}
          title="Unable to load GIS dataset."
          description="No asset records are available."
        />
      ) : (
        <AssetEmptyState
          icon={SearchX}
          title="No assets match your filters."
          description="Try a different search or clear the filters."
        />
      )}
    </Panel>
  );
}
