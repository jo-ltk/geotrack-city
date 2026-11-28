import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS, DEFAULT_LAYER_VISIBILITY } from "@/lib/constants";
import { filterAssets, hasActiveFilters, isShownOnMap, visibleOnMap } from "@/lib/filters";
import type { AssetFilters } from "@/types/asset";
import { makeAsset } from "./fixtures";

const assets = [
  makeAsset({ id: "GTA-0001", name: "Street Light 01", address: "Sector 2, Mumbai", zone: "north" }),
  makeAsset({
    id: "GTA-0002",
    name: "CCTV Camera 02",
    category: "cctv-camera",
    status: "critical",
    address: "Sector 3, Mumbai",
    zone: "east",
  }),
  makeAsset({
    id: "GTA-0013",
    name: "Water Tank 13",
    category: "water-tank",
    status: "maintenance",
    address: null,
    zone: "outside",
  }),
];

const ids = (filters: Partial<AssetFilters>) =>
  filterAssets(assets, { ...DEFAULT_FILTERS, ...filters }).map((a) => a.id);

describe("search", () => {
  it.each([
    ["name", "camera", ["GTA-0002"]],
    ["asset ID", "GTA-0013", ["GTA-0013"]],
    ["partial asset ID", "gta-000", ["GTA-0001", "GTA-0002"]],
    ["address", "sector 3", ["GTA-0002"]],
    ["upper case", "STREET LIGHT", ["GTA-0001"]],
    ["surrounding whitespace", "   water   ", ["GTA-0013"]],
    ["empty query", "", ["GTA-0001", "GTA-0002", "GTA-0013"]],
    ["whitespace-only query", "   ", ["GTA-0001", "GTA-0002", "GTA-0013"]],
    ["no match", "zzz", []],
  ])("matches by %s", (_label, query, expected) => {
    expect(ids({ query })).toEqual(expected);
  });

  it("does not throw when an asset has no address", () => {
    expect(() => ids({ query: "mumbai" })).not.toThrow();
    expect(ids({ query: "mumbai" })).toEqual(["GTA-0001", "GTA-0002"]);
  });
});

describe("filters", () => {
  it("filters by category, status and zone", () => {
    expect(ids({ category: "water-tank" })).toEqual(["GTA-0013"]);
    expect(ids({ status: "critical" })).toEqual(["GTA-0002"]);
    expect(ids({ zone: "outside" })).toEqual(["GTA-0013"]);
  });

  it("combines filters with each other and with search (AND)", () => {
    expect(ids({ category: "cctv-camera", status: "critical", zone: "east" })).toEqual(["GTA-0002"]);
    expect(ids({ category: "cctv-camera", zone: "north" })).toEqual([]);
    expect(ids({ status: "operational", query: "light" })).toEqual(["GTA-0001"]);
  });

  it("returns every asset once filters are cleared back to the defaults", () => {
    expect(ids(DEFAULT_FILTERS)).toHaveLength(3);
  });
});

describe("hasActiveFilters", () => {
  it("is false for the defaults and for a whitespace-only query", () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, query: "  " })).toBe(false);
  });

  it.each([
    { query: "light" },
    { category: "water-tank" as const },
    { status: "critical" as const },
    { zone: "outside" as const },
  ])("is true when %o is set", (change) => {
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, ...change })).toBe(true);
  });
});

describe("layer visibility", () => {
  const layers = { ...DEFAULT_LAYER_VISIBILITY, "cctv-camera": false };

  it("hides assets whose category layer is off", () => {
    expect(visibleOnMap(assets, layers).map((a) => a.id)).toEqual(["GTA-0001", "GTA-0013"]);
  });

  it("isShownOnMap requires both the filters and the layer", () => {
    expect(isShownOnMap(assets[1], DEFAULT_FILTERS, layers)).toBe(false);
    expect(isShownOnMap(assets[1], DEFAULT_FILTERS, DEFAULT_LAYER_VISIBILITY)).toBe(true);
    expect(isShownOnMap(assets[0], { ...DEFAULT_FILTERS, status: "critical" }, DEFAULT_LAYER_VISIBILITY)).toBe(false);
  });
});
