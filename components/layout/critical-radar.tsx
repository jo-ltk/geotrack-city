"use client";

import { useMemo, type CSSProperties } from "react";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { pill } from "@/components/ui/pill";
import type { GeoDataState } from "@/hooks/use-geo-data";
import {
  CATEGORY_OPTIONS,
  STATUS_COLORS,
  STATUS_OPTIONS,
  ZONE_OPTIONS,
  labelFor,
} from "@/lib/constants";
import { calculateTotals } from "@/lib/data";
import type { Asset } from "@/types/asset";

const RADAR_PERIOD_S = 3.2; // keep in step with --radar-period in globals.css
const NO_ASSETS: Asset[] = [];
const groupLabel =
  "px-3 pt-2 pb-1 font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase";

// Places each critical asset on the radar by its position within the dataset's extent.
function useBlips(all: Asset[], critical: Asset[]) {
  return useMemo(() => {
    if (all.length === 0) return [];
    const lons = all.map((a) => a.coordinates[0]);
    const lats = all.map((a) => a.coordinates[1]);
    const midLon = (Math.min(...lons) + Math.max(...lons)) / 2;
    const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const half =
      Math.max(Math.max(...lons) - Math.min(...lons), Math.max(...lats) - Math.min(...lats)) / 2 || 1;

    return critical.map((asset) => {
      const x = (asset.coordinates[0] - midLon) / half;
      const y = (asset.coordinates[1] - midLat) / half;
      const bearing = ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360;
      return {
        id: asset.id,
        left: `${50 + x * 36}%`,
        top: `${50 - y * 36}%`,
        // A negative delay makes the blip flash when the sweep reaches its bearing.
        delay: `${(bearing / 360 - 1) * RADAR_PERIOD_S}s`,
      };
    });
  }, [all, critical]);
}

interface CriticalRadarProps {
  data: GeoDataState;
  onSelectAsset: (id: string) => void;
}

// Header shortcut to the critical assets: network health, critical count per zone, and a list
// that selects the chosen asset on the map.
export function CriticalRadar({ data, onSelectAsset }: CriticalRadarProps) {
  const assets = data.status === "ready" ? data.assets : NO_ASSETS;
  const critical = useMemo(() => assets.filter((a) => a.status === "critical"), [assets]);
  const totals = useMemo(() => calculateTotals(assets), [assets]);
  const blips = useBlips(assets, critical);

  const zoneHotspots = useMemo(() => {
    const rows = ZONE_OPTIONS.map((zone) => ({
      label: zone.value === "outside" ? "Outside" : zone.label.replace(" Zone", ""),
      count: critical.filter((a) => a.zone === zone.value).length,
    })).filter((row) => row.count > 0);
    const max = Math.max(1, ...rows.map((r) => r.count));
    return rows.map((r) => ({ ...r, share: r.count / max }));
  }, [critical]);

  const healthy = totals.total > 0 ? Math.round((totals.active / totals.total) * 100) : 0;
  const statusSplit = [
    { key: "operational" as const, value: totals.active },
    { key: "maintenance" as const, value: totals.maintenance },
    { key: "critical" as const, value: totals.critical },
  ];

  const ready = data.status === "ready" && assets.length > 0;
  const label =
    data.status === "loading"
      ? "Loading critical assets"
      : ready
        ? `${critical.length} critical assets. Show the list`
        : "Critical assets unavailable";

  return (
    <Menu>
      <MenuTrigger
        aria-label={label}
        disabled={!ready}
        className={`${pill} gap-2.5 px-2.5 min-[400px]:ps-3.5 min-[400px]:pe-3 data-open:border-critical/60 md:-ms-3 lg:pe-4 [&>svg]:hidden`}
      >
        <span className="radar" aria-hidden="true">
          {blips.map((b) => (
            <span
              key={b.id}
              className="radar-blip"
              style={{ left: b.left, top: b.top, animationDelay: b.delay } as CSSProperties}
            />
          ))}
        </span>
        <span
          aria-hidden="true"
          className="hidden rounded-md bg-critical/15 px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-critical-soft tabular-nums min-[400px]:inline"
        >
          {ready ? critical.length : "–"}
        </span>
      </MenuTrigger>

      <MenuContent
        align="end"
        sideOffset={8}
        className="max-h-[min(36rem,calc(100svh-var(--header-height)-2rem))] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto"
      >
        <MenuGroup>
          <MenuGroupLabel className={groupLabel}>Network health</MenuGroupLabel>
          <div className="space-y-3 px-3 pt-1 pb-3">
            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold tabular-nums">{healthy}%</span>
              <span className="text-xs text-muted-foreground">
                of {totals.total} assets operational
              </span>
            </p>
            <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
              {statusSplit.map((s) => (
                <span
                  key={s.key}
                  className="h-full rounded-full"
                  style={{ flexGrow: s.value, backgroundColor: STATUS_COLORS[s.key] }}
                />
              ))}
            </div>
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {statusSplit.map((s) => (
                <li key={s.key} className="flex items-center gap-1.5">
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[s.key] }}
                  />
                  {labelFor(STATUS_OPTIONS, s.key)}
                  <span className="font-semibold text-foreground tabular-nums">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </MenuGroup>

        {zoneHotspots.length > 0 && (
          <>
            <MenuSeparator className="my-1 h-px bg-white/10" />
            <MenuGroup>
              <MenuGroupLabel className={groupLabel}>Critical assets by zone</MenuGroupLabel>
              <ul className="space-y-1.5 px-3 pt-1 pb-3">
                {zoneHotspots.map((z) => (
                  <li
                    key={z.label}
                    className="grid grid-cols-[4.5rem_1fr_1.5rem] items-center gap-2 text-xs"
                  >
                    <span className="text-muted-foreground">{z.label}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <span
                        className="block h-full rounded-full bg-critical"
                        style={{ width: `${z.share * 100}%` }}
                      />
                    </span>
                    <span className="text-right font-semibold tabular-nums">{z.count}</span>
                  </li>
                ))}
              </ul>
            </MenuGroup>
          </>
        )}

        <MenuSeparator className="my-1 h-px bg-white/10" />
        <MenuGroup>
          <MenuGroupLabel className={groupLabel}>Needs attention · show on map</MenuGroupLabel>
          {critical.map((asset) => (
            <MenuItem
              key={asset.id}
              value={asset.id}
              label={asset.name}
              onSelect={() => onSelectAsset(asset.id)}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-critical" />
                <span className="min-w-0">
                  <span className="block truncate">{asset.name}</span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    <span className="font-mono">{asset.id}</span> ·{" "}
                    {labelFor(CATEGORY_OPTIONS, asset.category)} ·{" "}
                    {labelFor(ZONE_OPTIONS, asset.zone)}
                  </span>
                </span>
              </span>
            </MenuItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
