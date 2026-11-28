import { CATEGORY_OPTIONS, STATUS_OPTIONS, ZONE_OPTIONS } from "@/lib/constants";
import { findZone } from "@/lib/geo-utils";
import type {
  Asset,
  AssetTotals,
  GeoData,
  Position,
  RejectedRecord,
  Zone,
} from "@/types/asset";

const ASSETS_FILE = "assets.geojson";
const ZONES_FILE = "zones.geojson";

type Result<T> = { ok: true; value: T } | { ok: false; reason: string };

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = <T>(reason: string): Result<T> => ({ ok: false, reason });

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function toPosition(value: unknown): Position | null {
  if (!Array.isArray(value) || value.length < 2) return null;
  const [lng, lat] = value;
  if (typeof lng !== "number" || typeof lat !== "number") return null;
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return null;
  return [lng, lat];
}

async function fetchJson(file: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`/data/${file}`);
  } catch {
    throw new Error(`${file} could not be reached.`);
  }
  if (!response.ok) throw new Error(`${file} could not be loaded (HTTP ${response.status}).`);
  try {
    return await response.json();
  } catch {
    throw new Error(`${file} is not valid JSON.`);
  }
}

// A broken file is fatal; a broken feature inside a valid file is only rejected.
function featuresOf(json: unknown, file: string): unknown[] {
  if (!isObject(json) || json.type !== "FeatureCollection" || !Array.isArray(json.features)) {
    throw new Error(`${file} is not a GeoJSON FeatureCollection.`);
  }
  return json.features;
}

function parseZone(feature: unknown): Result<Zone> {
  if (!isObject(feature) || feature.type !== "Feature") return fail("not a GeoJSON Feature");
  const { geometry, properties } = feature;
  if (!isObject(geometry) || geometry.type !== "Polygon" || !Array.isArray(geometry.coordinates)) {
    return fail("geometry is not a Polygon");
  }

  const rings: Position[][] = [];
  for (const ring of geometry.coordinates) {
    const positions: Position[] = [];
    for (const value of Array.isArray(ring) ? ring : []) {
      const position = toPosition(value);
      if (!position) return fail("polygon ring needs at least four valid positions");
      positions.push(position);
    }
    if (positions.length < 4) return fail("polygon ring needs at least four valid positions");
    const [first, last] = [positions[0], positions[positions.length - 1]];
    if (first[0] !== last[0] || first[1] !== last[1]) return fail("polygon ring is not closed");
    rings.push(positions);
  }
  if (rings.length === 0) return fail("polygon has no rings");

  const name = isObject(properties) ? text(properties.name) : null;
  const option = ZONE_OPTIONS.find((o) => o.label === name);
  if (!name || !option || option.value === "outside") {
    return fail(`unknown zone name "${name ?? "missing"}"`);
  }
  return ok({ name, slug: option.value, rings });
}

function parseAsset(feature: unknown, zones: Zone[]): Result<Asset> {
  if (!isObject(feature) || feature.type !== "Feature") return fail("not a GeoJSON Feature");
  const { geometry, properties } = feature;
  if (!isObject(geometry) || geometry.type !== "Point") return fail("geometry is not a Point");
  const coordinates = toPosition(geometry.coordinates);
  if (!coordinates) return fail("coordinates are not a valid [longitude, latitude] pair");
  if (!isObject(properties)) return fail("properties are missing");

  const id = text(properties.assetId);
  if (!id) return fail("assetId is missing");
  const name = text(properties.name);
  if (!name) return fail(`${id}: name is missing`);
  const category = CATEGORY_OPTIONS.find((o) => o.label === properties.category)?.value;
  if (!category) return fail(`${id}: unknown category "${String(properties.category)}"`);
  const status = STATUS_OPTIONS.find((o) => o.label === properties.status)?.value;
  if (!status) return fail(`${id}: unknown status "${String(properties.status)}"`);

  return ok({
    id,
    name,
    category,
    status,
    coordinates,
    zone: findZone(coordinates, zones)?.slug ?? "outside",
    installationDate: text(properties.installationDate),
    address: text(properties.address),
    description: text(properties.description),
  });
}

export async function loadGeoData(): Promise<GeoData> {
  const [assetJson, zoneJson] = await Promise.all([fetchJson(ASSETS_FILE), fetchJson(ZONES_FILE)]);
  const rejected: RejectedRecord[] = [];

  const zones: Zone[] = [];
  featuresOf(zoneJson, ZONES_FILE).forEach((feature, index) => {
    const result = parseZone(feature);
    if (!result.ok) rejected.push({ file: ZONES_FILE, index, reason: result.reason });
    else if (zones.some((zone) => zone.slug === result.value.slug)) {
      rejected.push({ file: ZONES_FILE, index, reason: `duplicate zone "${result.value.name}"` });
    } else zones.push(result.value);
  });

  // Zones are parsed first because each asset's zone is computed from the polygons.
  const assets: Asset[] = [];
  const seenIds = new Set<string>();
  featuresOf(assetJson, ASSETS_FILE).forEach((feature, index) => {
    const result = parseAsset(feature, zones);
    if (!result.ok) rejected.push({ file: ASSETS_FILE, index, reason: result.reason });
    else if (seenIds.has(result.value.id)) {
      rejected.push({ file: ASSETS_FILE, index, reason: `${result.value.id}: duplicate assetId` });
    } else {
      seenIds.add(result.value.id);
      assets.push(result.value);
    }
  });

  if (rejected.length > 0 && process.env.NODE_ENV !== "production") {
    console.warn(`GeoTrack rejected ${rejected.length} GeoJSON record(s):`, rejected);
  }
  return { assets, zones, rejected };
}

export function calculateTotals(assets: Asset[]): AssetTotals {
  const count = (status: Asset["status"]) => assets.filter((a) => a.status === status).length;
  return {
    total: assets.length,
    active: count("operational"),
    maintenance: count("maintenance"),
    critical: count("critical"),
  };
}
