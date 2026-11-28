import { DEFAULT_FILTERS } from "@/lib/constants";
import type { Asset, AssetFilters, LayerVisibility } from "@/types/asset";

export function matchesFilters(asset: Asset, filters: AssetFilters): boolean {
  if (filters.category !== "all" && asset.category !== filters.category) return false;
  if (filters.status !== "all" && asset.status !== filters.status) return false;
  if (filters.zone !== "all" && asset.zone !== filters.zone) return false;

  const query = filters.query.trim().toLowerCase();
  if (!query) return true;
  return [asset.name, asset.id, asset.address].some(
    (field) => field?.toLowerCase().includes(query) ?? false,
  );
}

export function filterAssets(assets: Asset[], filters: AssetFilters): Asset[] {
  return assets.filter((asset) => matchesFilters(asset, filters));
}

export function hasActiveFilters(filters: AssetFilters): boolean {
  return (
    filters.query.trim() !== DEFAULT_FILTERS.query ||
    filters.category !== DEFAULT_FILTERS.category ||
    filters.status !== DEFAULT_FILTERS.status ||
    filters.zone !== DEFAULT_FILTERS.zone
  );
}

export function visibleOnMap(assets: Asset[], layers: LayerVisibility): Asset[] {
  return assets.filter((asset) => layers[asset.category]);
}

export function isShownOnMap(asset: Asset, filters: AssetFilters, layers: LayerVisibility) {
  return matchesFilters(asset, filters) && layers[asset.category];
}
