import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findZone, pointInPolygon, pointInRing, toLatLng } from "@/lib/geo-utils";
import type { Position, Zone } from "@/types/asset";

const square: Position[] = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
const hole: Position[] = [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]];

describe("toLatLng", () => {
  it("swaps GeoJSON [lng, lat] into Leaflet [lat, lng]", () => {
    expect(toLatLng([72.825451, 19.088548])).toEqual([19.088548, 72.825451]);
  });
});

describe("pointInRing / pointInPolygon", () => {
  it("detects points inside and outside a ring", () => {
    expect(pointInRing([5, 5], square)).toBe(true);
    expect(pointInRing([15, 5], square)).toBe(false);
    expect(pointInRing([5, -1], square)).toBe(false);
  });

  it("excludes points that fall in a hole", () => {
    expect(pointInPolygon([2, 2], [square, hole])).toBe(true);
    expect(pointInPolygon([5, 5], [square, hole])).toBe(false);
  });

  it("treats an empty polygon as containing nothing", () => {
    expect(pointInPolygon([5, 5], [])).toBe(false);
  });

  // Documents the ray-casting edge rule the README describes for axis-aligned rectangles.
  it("counts the west and south edges as inside, the east and north edges as outside", () => {
    expect(pointInRing([0, 5], square)).toBe(true);
    expect(pointInRing([5, 0], square)).toBe(true);
    expect(pointInRing([10, 5], square)).toBe(false);
    expect(pointInRing([5, 10], square)).toBe(false);
  });
});

describe("findZone with the supplied zones", () => {
  const raw = JSON.parse(readFileSync("public/data/zones.geojson", "utf8"));
  const slugs: Record<string, Zone["slug"]> = {
    "North Zone": "north",
    "East Zone": "east",
    "South Zone": "south",
    "West Zone": "west",
  };
  const zones: Zone[] = raw.features.map((f: { properties: { name: string }; geometry: { coordinates: Position[][] } }) => ({
    name: f.properties.name,
    slug: slugs[f.properties.name],
    rings: f.geometry.coordinates,
  }));

  it.each([
    ["north", [72.8577, 19.101]],
    ["east", [72.8977, 19.101]],
    ["south", [72.8577, 19.051]],
    ["west", [72.8977, 19.051]],
  ] as const)("finds the %s zone for a point at its centre", (slug, point) => {
    expect(findZone([...point], zones)?.slug).toBe(slug);
  });

  it.each([
    ["the gap between zones", [72.8777, 19.076]],
    ["a point far away", [77.2, 28.6]],
  ] as const)("returns null for %s", (_label, point) => {
    expect(findZone([...point], zones)).toBeNull();
  });
});
