"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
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
import { useGeoData } from "@/hooks/use-geo-data";
import {
  CATEGORY_OPTIONS,
  STATUS_COLORS,
  STATUS_OPTIONS,
  ZONE_OPTIONS,
  labelFor,
} from "@/lib/constants";
import { calculateTotals } from "@/lib/data";
import { requestAssetFocus } from "@/lib/focus-asset";
import type { Asset } from "@/types/asset";

const RADAR_PERIOD_S = 3.2; // keep in step with --radar-period in globals.css
const TICK_MS = 3200;

/* Place each critical asset on the radar by its real position within the dataset's extent. */
function useBlips(all: Asset[], critical: Asset[]) {
  return useMemo(() => {
    if (all.length === 0) return [];
    const lons = all.map((a) => a.coordinates[0]);
    const lats = all.map((a) => a.coordinates[1]);
    const [minLon, maxLon] = [Math.min(...lons), Math.max(...lons)];
    const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
    const midLon = (minLon + maxLon) / 2;
    const midLat = (minLat + maxLat) / 2;
    const half = Math.max(maxLon - minLon, maxLat - minLat) / 2 || 1;

    return critical.map((asset) => {
      const x = (asset.coordinates[0] - midLon) / half; // -1..1, east positive
      const y = (asset.coordinates[1] - midLat) / half; // -1..1, north positive
      const bearing = ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360; // clockwise from north
      return {
        id: asset.id,
        left: `${50 + x * 36}%`,
        top: `${50 - y * 36}%`,
        // Negative delay: the blip flashes exactly when the sweep reaches its bearing.
        delay: `${(bearing / 360 - 1) * RADAR_PERIOD_S}s`,
      };
    });
  }, [all, critical]);
}

/* Cycles through the critical assets; holds still while hovered, focused, open or reduced motion. */
function useTicker(length: number, paused: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (paused || length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % length), TICK_MS);
    return () => window.clearInterval(timer);
  }, [length, paused]);

  return length === 0 ? 0 : index % length;
}

/*
  Replaces Sync: a live read of the dataset. The radar plots every critical asset, the ticker
  names them one by one, and the menu breaks the network down by status and by zone. Choosing an
  asset selects it on the map.
*/
export function CriticalRadar() {
  const data = useGeoData();
  const [open, setOpen] = useState(false);
  const [hold, setHold] = useState(false);

  const assets = useMemo(() => (data.status === "ready" ? data.assets : []), [data]);
  const critical = useMemo(() => assets.filter((a) => a.status === "critical"), [assets]);
  const totals = useMemo(() => calculateTotals(assets), [assets]);
  const blips = useBlips(assets, critical);
  const index = useTicker(critical.length, open || hold);
  const current = critical[index];

  const zoneHotspots = useMemo(() => {
    const rows = ZONE_OPTIONS.map((zone) => ({
      label: zone.label.replace(" Zone", "").replace("Outside Defined Zones", "Outside"),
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

  const ready = data.status === "ready";
  const label =
    data.status === "loading"
      ? "Scanning critical assets"
      : data.status === "error"
        ? "Critical assets unavailable"
        : `${critical.length} critical assets. Show the list`;

  return (
    <Menu open={open} onOpenChange={setOpen}>
      <MenuTrigger
        aria-label={label}
        disabled={!ready}
        onPointerEnter={() => setHold(true)}
        onPointerLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={() => setHold(false)}
        className={`${pill} -ms-3 gap-2.5 px-2.5 min-[400px]:ps-3.5 min-[400px]:pe-3 data-open:border-[#ef4444]/60 lg:pe-4 [&>svg]:hidden`}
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

        {/* The ticker only has room on wide screens, beside the full nav row. */}
        <span
          aria-hidden="true"
          className="hidden w-44 min-w-0 flex-col items-start text-left leading-tight 2xl:flex"
        >
          <span className="font-mono text-[0.5625rem] tracking-[0.16em] text-[#ff8a8a] uppercase">
            {ready ? `Critical · ${index + 1}/${critical.length}` : "Scanning"}
          </span>
          <span key={current?.id ?? "none"} className="ticker-in block w-full truncate text-[0.8125rem] text-foreground">
            {current ? current.name : data.status === "error" ? "Data unavailable" : "Reading dataset…"}
          </span>
        </span>

        <span
          aria-hidden="true"
          className="hidden rounded-md bg-[#ef4444]/15 px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-[#ff8a8a] tabular-nums min-[400px]:inline"
        >
          {ready ? critical.length : "–"}
        </span>
      </MenuTrigger>

      <MenuContent align="end" sideOffset={8} className="w-[min(22rem,calc(100vw-1.5rem))] max-h-[min(36rem,calc(100svh-var(--header-height)-2rem))] overflow-y-auto">
        <MenuGroup>
          <MenuGroupLabel className="px-3 pt-2 pb-1 font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase">
            Network health
          </MenuGroupLabel>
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
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.key] }} />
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
              <MenuGroupLabel className="px-3 pt-2 pb-1 font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase">
                Critical hotspots
              </MenuGroupLabel>
              <ul className="space-y-1.5 px-3 pt-1 pb-3">
                {zoneHotspots.map((z) => (
                  <li key={z.label} className="grid grid-cols-[4.5rem_1fr_1.5rem] items-center gap-2 text-xs">
                    <span className="text-muted-foreground">{z.label}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <span
                        className="block h-full rounded-full bg-[#ef4444] shadow-[0_0_8px] shadow-[#ef4444]/60"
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
          <MenuGroupLabel className="px-3 pt-2 pb-1 font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase">
            Needs attention · show on map
          </MenuGroupLabel>
          {critical.map((asset) => (
            <MenuItem
              key={asset.id}
              value={asset.id}
              label={asset.name}
              onSelect={() => requestAssetFocus(asset.id)}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS.critical }}
                />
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
