import type { Asset, AssetFilters, LayerVisibility } from "@/types/asset";

export function filterAssets(assets: Asset[], filters: AssetFilters): Asset[] {
  const query = filters.query.trim().toLowerCase();
  return assets.filter((asset) => {
    if (filters.category !== "all" && asset.category !== filters.category) return false;
    if (filters.status !== "all" && asset.status !== filters.status) return false;
    if (filters.zone !== "all" && asset.zone !== filters.zone) return false;
    if (!query) return true;
    return [asset.name, asset.id, asset.address].some((field) =>
      field.toLowerCase().includes(query),
    );
  });
}

export function isDefaultFilters(a: AssetFilters, b: AssetFilters) {
  return (
    a.query === b.query &&
    a.category === b.category &&
    a.status === b.status &&
    a.zone === b.zone
  );
}

export function visibleOnMap(assets: Asset[], layers: LayerVisibility) {
  return assets.filter((asset) => layers[asset.category]);
}
