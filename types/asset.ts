export type AssetCategory =
  | "street-light"
  | "cctv-camera"
  | "water-tank"
  | "public-park"
  | "waste-collection-point";

export type AssetStatus = "operational" | "maintenance" | "critical";

export type AssetZone = "north" | "east" | "south" | "west" | "outside";

export type Position = [longitude: number, latitude: number];

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  status: AssetStatus;
  zone: AssetZone;
  coordinates: Position;
  // Optional in the source data: null means the record does not provide a value.
  installationDate: string | null;
  address: string | null;
  description: string | null;
}

export interface Zone {
  name: string;
  slug: Exclude<AssetZone, "outside">;
  rings: Position[][];
}

export interface RejectedRecord {
  file: "assets.geojson" | "zones.geojson";
  index: number;
  reason: string;
}

export interface GeoData {
  assets: Asset[];
  zones: Zone[];
  rejected: RejectedRecord[];
}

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
