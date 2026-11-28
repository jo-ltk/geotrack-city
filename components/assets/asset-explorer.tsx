"use client";

import { useEffect, useRef } from "react";
import { ArrowDownRight, SearchX } from "lucide-react";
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
          className="inline-flex h-8 shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-[#171717] px-3 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase tabular-nums"
        >
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-accent shadow-[0_0_8px] shadow-accent/70"
          />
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
          hasActiveFilters={hasActiveFilters}
          onFiltersChange={onFiltersChange}
          onClear={() => onFiltersChange(DEFAULT_FILTERS)}
        />
      </div>
      {status === "ready" && results.length > 0 ? (
        /*
          Rows join vertically the way the header's pills join sideways: each row tucks its bottom
          edge under the next, which draws on top in DOM order. The selected row is lifted so its
          accent outline shows whole.
        */
        <ul
          ref={listRef}
          className="grid min-w-0 max-h-[26rem] min-h-0 flex-1 grid-cols-1 content-start overflow-y-auto overscroll-contain px-3 pt-3 pb-4 [mask-image:linear-gradient(to_bottom,transparent,black_8px,black_calc(100%-14px),transparent)] md:max-h-[22rem] lg:max-h-none sm:px-4"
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
                      ? "border-accent/70 bg-[#16302c]"
                      : "border-white/15 bg-[#171717] hover:border-white/35 hover:bg-[#1d1d1d]"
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
