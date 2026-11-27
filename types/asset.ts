export type AssetCategory =
  | "street-light"
  | "cctv-camera"
  | "water-tank"
  | "public-park"
  | "waste-collection-point";

export type AssetStatus = "operational" | "maintenance" | "critical";

export type AssetZone =
  | "north"
  | "east"
  | "south"
  | "west"
  | "outside";

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  status: AssetStatus;
  zone: AssetZone;
  installationDate: string;
  address: string;
  description: string;
  coordinates: [longitude: number, latitude: number];
}

export interface Zone {
  id: string;
  name: string;
  slug: Exclude<AssetZone, "outside">;
  description: string;
  rings: [longitude: number, latitude: number][][];
}

export interface AssetFeatureProperties {
  assetId: string;
  name: string;
  category: string;
  status: string;
  installationDate: string;
  address: string;
  description: string;
}

export interface ZoneFeatureProperties {
  zoneId: string;
  name: string;
  description: string;
}

export interface GeoFeature<G, P> {
  type: "Feature";
  geometry: G;
  properties: P;
}

export interface GeoFeatureCollection<F> {
  type: "FeatureCollection";
  features: F[];
}

export type AssetFeatureCollection = GeoFeatureCollection<
  GeoFeature<{ type: "Point"; coordinates: [number, number] }, AssetFeatureProperties>
>;

export type ZoneFeatureCollection = GeoFeatureCollection<
  GeoFeature<{ type: "Polygon"; coordinates: number[][][] }, ZoneFeatureProperties>
>;

export interface AssetFilters {
  query: string;
  category: AssetCategory | "all";
  status: AssetStatus | "all";
  zone: AssetZone | "all";
}

export interface AssetTotals {
  total: number;
  active: number;
  maintenance: number;
  critical: number;
}

export type LayerId = AssetCategory | "zone-boundaries";

export type LayerVisibility = Record<LayerId, boolean>;
