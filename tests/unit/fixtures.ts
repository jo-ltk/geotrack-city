import type { Asset } from "@/types/asset";

export function assetFeature(overrides: Record<string, unknown> = {}, coordinates: unknown = [72.85, 19.1]) {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates },
    properties: {
      assetId: "GTA-0001",
      name: "Street Light 01",
      category: "Street Light",
      status: "Operational",
      installationDate: "2020-02-15",
      address: "Sector 2, Mumbai, Maharashtra",
      description: "Test asset",
      ...overrides,
    },
  };
}

export function zoneFeature(name: string, [west, south, east, north]: number[]) {
  return {
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]],
    },
    properties: { zoneId: name, name, description: "Test zone" },
  };
}

export const collection = (features: unknown[]) => ({ type: "FeatureCollection", features });

export function makeAsset(overrides: Partial<Asset> = {}): Asset {
  return {
    id: "GTA-0001",
    name: "Street Light 01",
    category: "street-light",
    status: "operational",
    zone: "north",
    coordinates: [72.85, 19.1],
    installationDate: "2020-02-15",
    address: "Sector 2, Mumbai, Maharashtra",
    description: "Test asset",
    ...overrides,
  };
}

/** Serves the given JSON bodies for /data/assets.geojson and /data/zones.geojson. */
export function stubGeoFetch(files: { assets: unknown; zones: unknown }) {
  return async (input: RequestInfo | URL) => {
    const url = String(input);
    const body = url.includes("assets") ? files.assets : files.zones;
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status: 200 });
  };
}
