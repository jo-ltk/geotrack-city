import { CATEGORY_OPTIONS, STATUS_OPTIONS, ZONE_OPTIONS } from "@/lib/constants";
import { findZone } from "@/lib/geo-utils";
import type {
  Asset,
  AssetFeatureCollection,
  AssetTotals,
  Zone,
  ZoneFeatureCollection,
} from "@/types/asset";

function slugFor<T extends string>(
  options: { value: T; label: string }[],
  label: string,
  what: string,
): T {
  const match = options.find((option) => option.label === label);
  if (!match) throw new Error(`Unknown ${what}: ${label}`);
  return match.value;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return (await response.json()) as T;
}

type GeoData = { assets: Asset[]; zones: Zone[] };

let geoDataRequest: Promise<GeoData> | null = null;

/* One shared request: the header and the dashboard both read the dataset. A failure is not cached. */
export function loadGeoData(): Promise<GeoData> {
  geoDataRequest ??= fetchGeoData().catch((error) => {
    geoDataRequest = null;
    throw error;
  });
  return geoDataRequest;
}

async function fetchGeoData(): Promise<GeoData> {
  const [assetData, zoneData] = await Promise.all([
    fetchJson<AssetFeatureCollection>("/data/assets.geojson"),
    fetchJson<ZoneFeatureCollection>("/data/zones.geojson"),
  ]);

  const zones: Zone[] = zoneData.features.map(({ properties, geometry }) => ({
    id: properties.zoneId,
    name: properties.name,
    slug: slugFor(ZONE_OPTIONS, properties.name, "zone") as Zone["slug"],
    description: properties.description,
    rings: geometry.coordinates as Zone["rings"],
  }));

  const assets: Asset[] = assetData.features.map(({ properties, geometry }) => {
    const coordinates = geometry.coordinates;
    return {
      id: properties.assetId,
      name: properties.name,
      category: slugFor(CATEGORY_OPTIONS, properties.category, "category"),
      status: slugFor(STATUS_OPTIONS, properties.status, "status"),
      zone: findZone(coordinates, zones)?.slug ?? "outside",
      installationDate: properties.installationDate,
      address: properties.address,
      description: properties.description,
      coordinates,
    };
  });

  return { assets, zones };
}

export function calculateTotals(assets: Asset[]): AssetTotals {
  return {
    total: assets.length,
    active: assets.filter((a) => a.status === "operational").length,
    maintenance: assets.filter((a) => a.status === "maintenance").length,
    critical: assets.filter((a) => a.status === "critical").length,
  };
}
