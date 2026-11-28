import { expect, type Page } from "@playwright/test";

export const explorer = (page: Page) => page.locator("#assets");
export const rows = (page: Page) => explorer(page).getByRole("list").getByRole("button");
export const markers = (page: Page) => page.locator("path.asset-marker");
export const zonePolygons = (page: Page) => page.locator(".leaflet-zones-pane path");
export const details = (page: Page) => page.getByRole("region", { name: "Asset Details" });
export const popupTitle = (page: Page) => page.locator(".leaflet-popup .asset-popup-title");
export const marker = (page: Page, id: string) => page.locator(`path.asset-marker[data-asset-id="${id}"]`);
export const row = (page: Page, id: string) => rows(page).filter({ hasText: id });

export async function openDashboard(page: Page) {
  await page.goto("/");
  // Generous: the map chunk, both GeoJSON files and Leaflet must all be ready.
  await expect(markers(page)).toHaveCount(40, { timeout: 20_000 });
}

/** The screen-reader value of a metric card, which is the exact number (no count-up animation). */
export function metricValue(page: Page, title: string) {
  return page
    .locator("article", { has: page.getByRole("heading", { name: title, exact: true }) })
    .locator("p .sr-only");
}

export async function chooseFilter(page: Page, label: "Category" | "Status" | "Zone", option: string) {
  await explorer(page).getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

/** Screen position of a marker; used to compare map positions before and after an action. */
export async function markerPosition(page: Page, id: string) {
  const box = await marker(page, id).boundingBox();
  if (!box) throw new Error(`marker ${id} is not rendered`);
  return { x: Math.round(box.x), y: Math.round(box.y) };
}
