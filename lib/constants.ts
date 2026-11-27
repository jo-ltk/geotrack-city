import type {
  AssetCategory,
  AssetFilters,
  AssetStatus,
  AssetTotals,
  AssetZone,
  LayerId,
  LayerVisibility,
} from "@/types/asset";

interface Option<T extends string> {
  value: T;
  label: string;
}

export const CATEGORY_OPTIONS: Option<AssetCategory>[] = [
  { value: "street-light", label: "Street Light" },
  { value: "cctv-camera", label: "CCTV Camera" },
  { value: "water-tank", label: "Water Tank" },
  { value: "public-park", label: "Public Park" },
  { value: "waste-collection-point", label: "Waste Collection Point" },
];

export const STATUS_OPTIONS: Option<AssetStatus>[] = [
  { value: "operational", label: "Operational" },
  { value: "maintenance", label: "Maintenance" },
  { value: "critical", label: "Critical" },
];

export const ZONE_OPTIONS: Option<AssetZone>[] = [
  { value: "north", label: "North Zone" },
  { value: "east", label: "East Zone" },
  { value: "south", label: "South Zone" },
  { value: "west", label: "West Zone" },
  { value: "outside", label: "Outside Defined Zones" },
];

export const DEFAULT_FILTERS: AssetFilters = {
  query: "",
  category: "all",
  status: "all",
  zone: "all",
};

export const EMPTY_TOTALS: AssetTotals = {
  total: 0,
  active: 0,
  maintenance: 0,
  critical: 0,
};

export const ASSET_LAYERS: { id: LayerId; label: string }[] = [
  { id: "street-light", label: "Street Lights" },
  { id: "cctv-camera", label: "CCTV Cameras" },
  { id: "water-tank", label: "Water Tanks" },
  { id: "public-park", label: "Public Parks" },
  { id: "waste-collection-point", label: "Waste Collection Points" },
];

export const GEOGRAPHIC_LAYERS: { id: LayerId; label: string }[] = [
  { id: "zone-boundaries", label: "Zone Boundaries" },
];

export const DEFAULT_LAYER_VISIBILITY: LayerVisibility = {
  "street-light": true,
  "cctv-camera": true,
  "water-tank": true,
  "public-park": true,
  "waste-collection-point": true,
  "zone-boundaries": true,
};

export const STATUS_COLORS: Record<AssetStatus, string> = {
  operational: "#22c55e",
  maintenance: "#f97316",
  critical: "#ef4444",
};

export const ZONE_BORDER_COLOR = "#2ecfbb";

export function labelFor<T extends string>(
  options: { value: T; label: string }[],
  value: T,
) {
  return options.find((option) => option.value === value)?.label ?? value;
}

// Where the details bar floats over a small map, the marker popup would repeat it and collide with the map controls.
export const COMPACT_MAP_QUERY =
  "(min-width: 1024px) and (max-width: 1535px), (min-width: 1024px) and (max-height: 899px)";
