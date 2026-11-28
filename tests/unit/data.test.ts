import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { calculateTotals, loadGeoData } from "@/lib/data";
import { assetFeature, collection, makeAsset, stubGeoFetch, zoneFeature } from "./fixtures";

const NORTH = zoneFeature("North Zone", [72.83, 19.08, 72.87, 19.12]);
const SOUTH = zoneFeature("South Zone", [72.83, 19.03, 72.87, 19.07]);
const ZONES = collection([NORTH, SOUTH]);

function load(assets: unknown, zones: unknown = ZONES) {
  vi.stubGlobal("fetch", stubGeoFetch({ assets, zones }));
  return loadGeoData();
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("loadGeoData with the supplied dataset", () => {
  it("loads all 40 assets and 4 zones without rejecting anything", async () => {
    const read = (file: string) => JSON.parse(readFileSync(`public/data/${file}`, "utf8"));
    const data = await load(read("assets.geojson"), read("zones.geojson"));

    expect(data.assets).toHaveLength(40);
    expect(data.zones.map((z) => z.name)).toEqual(["North Zone", "East Zone", "South Zone", "West Zone"]);
    expect(data.rejected).toEqual([]);
    expect(calculateTotals(data.assets)).toEqual({ total: 40, active: 13, maintenance: 14, critical: 13 });

    const perZone = Object.groupBy(data.assets, (a) => a.zone);
    expect(Object.fromEntries(Object.entries(perZone).map(([k, v]) => [k, v?.length]))).toEqual({
      north: 4,
      east: 9,
      south: 9,
      west: 3,
      outside: 15,
    });
  });
});

describe("asset validation", () => {
  it("maps a valid record and assigns its zone geographically", async () => {
    const { assets, rejected } = await load(collection([assetFeature()]));
    expect(rejected).toEqual([]);
    expect(assets[0]).toEqual({
      id: "GTA-0001",
      name: "Street Light 01",
      category: "street-light",
      status: "operational",
      zone: "north",
      coordinates: [72.85, 19.1],
      installationDate: "2020-02-15",
      address: "Sector 2, Mumbai, Maharashtra",
      description: "Test asset",
    });
  });

  it("assigns 'outside' to a point inside no polygon", async () => {
    const { assets } = await load(collection([assetFeature({}, [72.85, 19.075])]));
    expect(assets[0].zone).toBe("outside");
  });

  it("keeps records with missing optional properties as null, without inventing values", async () => {
    const feature = assetFeature({ address: undefined, description: "   ", installationDate: undefined });
    const { assets, rejected } = await load(collection([feature]));
    expect(rejected).toEqual([]);
    expect(assets[0]).toMatchObject({ address: null, description: null, installationDate: null });
  });

  it.each([
    ["assetId", { assetId: undefined }, "assetId is missing"],
    ["name", { name: "" }, "GTA-0001: name is missing"],
    ["category", { category: "Bus Stop" }, 'GTA-0001: unknown category "Bus Stop"'],
    ["status", { status: "Broken" }, 'GTA-0001: unknown status "Broken"'],
  ])("rejects a record with an invalid %s", async (_field, overrides, reason) => {
    const { assets, rejected } = await load(collection([assetFeature(overrides)]));
    expect(assets).toEqual([]);
    expect(rejected).toEqual([{ file: "assets.geojson", index: 0, reason }]);
  });

  it.each([
    ["out-of-range longitude", [999, 19.1]],
    ["out-of-range latitude", [72.85, 95]],
    ["non-numeric values", ["72.85", 19.1]],
    ["a single number", [72.85]],
    ["no coordinates", null],
  ])("rejects %s", async (_label, coordinates) => {
    const { assets, rejected } = await load(collection([assetFeature({}, coordinates)]));
    expect(assets).toEqual([]);
    expect(rejected[0].reason).toBe("coordinates are not a valid [longitude, latitude] pair");
  });

  it("rejects non-Point geometry and non-Feature entries", async () => {
    const polygonAsset = { ...assetFeature(), geometry: NORTH.geometry };
    const { rejected } = await load(collection([polygonAsset, { type: "Feature" }, null]));
    expect(rejected.map((r) => r.reason)).toEqual([
      "geometry is not a Point",
      "geometry is not a Point",
      "not a GeoJSON Feature",
    ]);
  });

  it("keeps the first of two records with the same assetId", async () => {
    const { assets, rejected } = await load(
      collection([assetFeature({ name: "First" }), assetFeature({ name: "Second" })]),
    );
    expect(assets.map((a) => a.name)).toEqual(["First"]);
    expect(rejected).toEqual([{ file: "assets.geojson", index: 1, reason: "GTA-0001: duplicate assetId" }]);
  });

  it("loads the valid records of a partially valid dataset", async () => {
    const { assets, rejected } = await load(
      collection([
        assetFeature({ assetId: "GTA-0001" }),
        assetFeature({ assetId: "GTA-0002", status: "Unknown" }),
        assetFeature({ assetId: "GTA-0003", status: "Critical" }),
      ]),
    );
    expect(assets.map((a) => a.id)).toEqual(["GTA-0001", "GTA-0003"]);
    expect(rejected).toHaveLength(1);
    expect(calculateTotals(assets)).toEqual({ total: 2, active: 1, maintenance: 0, critical: 1 });
    expect(console.warn).toHaveBeenCalledOnce();
  });
});

describe("zone validation", () => {
  const ring = NORTH.geometry.coordinates[0];

  it.each([
    ["an open ring", { type: "Polygon", coordinates: [ring.slice(0, 4)] }, "polygon ring is not closed"],
    ["too few positions", { type: "Polygon", coordinates: [[ring[0], ring[1], ring[0]]] }, "polygon ring needs at least four valid positions"],
    ["an invalid position", { type: "Polygon", coordinates: [[...ring.slice(0, 4), [999, 0]]] }, "polygon ring needs at least four valid positions"],
    ["no rings", { type: "Polygon", coordinates: [] }, "polygon has no rings"],
    ["a Point geometry", { type: "Point", coordinates: [72.8, 19] }, "geometry is not a Polygon"],
  ])("rejects a zone with %s", async (_label, geometry, reason) => {
    const { zones, rejected } = await load(collection([]), collection([{ ...NORTH, geometry }]));
    expect(zones).toEqual([]);
    expect(rejected).toEqual([{ file: "zones.geojson", index: 0, reason }]);
  });

  it("rejects unknown and duplicate zone names", async () => {
    const unknown = { ...NORTH, properties: { name: "Central Zone" } };
    const { zones, rejected } = await load(collection([]), collection([NORTH, NORTH, unknown]));
    expect(zones.map((z) => z.slug)).toEqual(["north"]);
    expect(rejected.map((r) => r.reason)).toEqual(['duplicate zone "North Zone"', 'unknown zone name "Central Zone"']);
  });
});

describe("file-level failures", () => {
  it("fails on an HTTP error", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
    await expect(loadGeoData()).rejects.toThrow("assets.geojson could not be loaded (HTTP 404).");
  });

  it("fails on a network error", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(loadGeoData()).rejects.toThrow("could not be reached.");
  });

  it("fails on invalid JSON", async () => {
    await expect(load("{not json")).rejects.toThrow("assets.geojson is not valid JSON.");
  });

  it("fails when the file is not a FeatureCollection", async () => {
    await expect(load({ features: [] })).rejects.toThrow("assets.geojson is not a GeoJSON FeatureCollection.");
  });
});

describe("calculateTotals", () => {
  it("returns zeros for an empty dataset", () => {
    expect(calculateTotals([])).toEqual({ total: 0, active: 0, maintenance: 0, critical: 0 });
  });

  it("counts each status", () => {
    const assets = [
      makeAsset({ id: "1", status: "operational" }),
      makeAsset({ id: "2", status: "maintenance" }),
      makeAsset({ id: "3", status: "maintenance" }),
      makeAsset({ id: "4", status: "critical" }),
    ];
    expect(calculateTotals(assets)).toEqual({ total: 4, active: 1, maintenance: 2, critical: 1 });
  });
});
