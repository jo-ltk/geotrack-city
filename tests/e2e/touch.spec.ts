import { expect, test, type Page } from "@playwright/test";
import { chooseFilter, details, marker, openDashboard, popupTitle, row, rows } from "./helpers";

// Chromium touch emulation (Pixel 7 profile). Real devices may still differ, see the README.

type Point = { x: number; y: number };

/** Sends a raw multi-touch gesture: one list of touch points per step, then lifts every finger. */
async function gesture(page: Page, steps: Point[][]) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: steps[0] });
  for (const points of steps.slice(1)) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: points });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

const zoomOf = (page: Page) =>
  page.evaluate(() => {
    const levels = [...document.querySelectorAll<HTMLImageElement>(".leaflet-tile-loaded")].map((tile) =>
      Number(tile.src.split("/").at(-3)),
    );
    return Math.max(...levels);
  });

test.beforeEach(async ({ page }) => {
  await openDashboard(page);
});

test("the mobile menu opens, lists the sections and navigates", async ({ page }) => {
  await page.getByRole("button", { name: "Open navigation" }).tap();
  const items = page.getByRole("menuitem");
  await expect(items).toHaveText([/Overview/, /Map/, /Assets/]);
  await items.filter({ hasText: "Assets" }).tap();
  await expect(page.locator("#assets")).toBeInViewport();
});

test("tapping a row selects the asset and brings the details into view", async ({ page }) => {
  await row(page, "GTA-0004").tap();
  await expect(row(page, "GTA-0004")).toHaveAttribute("aria-current", "true");
  await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("Public Park 04");
  await expect(details(page)).toBeInViewport();
  await expect(popupTitle(page)).toHaveText("Public Park 04");
});

test("tapping a marker selects it", async ({ page }) => {
  await page.locator("#map").scrollIntoViewIfNeeded();
  const box = (await marker(page, "GTA-0003").boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(row(page, "GTA-0003")).toHaveAttribute("aria-current", "true");
});

test("filters, search and layer switches work by touch", async ({ page }) => {
  await chooseFilter(page, "Status", "Maintenance");
  await expect(rows(page)).toHaveCount(14);
  await page.getByRole("searchbox", { name: /Search assets/ }).tap();
  await page.keyboard.type("tank");
  await expect(rows(page)).toHaveCount(2); // GTA-0013 and GTA-0028

  await page.getByRole("button", { name: "Layers" }).tap();
  await page.getByRole("switch", { name: "Water Tanks" }).tap();
  await expect(page.locator("path.asset-marker")).toHaveCount(0);
});

test("one finger scrolls the page over the map instead of panning it", async ({ page }) => {
  await page.evaluate(() => document.querySelector("#map")!.scrollIntoView({ block: "start", behavior: "instant" }));
  const before = await page.evaluate(() => window.scrollY);
  const box = (await page.locator(".leaflet-container").boundingBox())!;
  const x = box.x + box.width / 2;
  const startY = box.y + Math.min(300, box.height - 40);

  await gesture(page, Array.from({ length: 9 }, (_, i) => [{ x, y: startY - i * 25 }]));

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 50);
  await expect(page.getByText("Use two fingers to move the map")).toBeVisible();
});

test("two-finger pinch zooms the map", async ({ page }) => {
  await page.locator("#map").scrollIntoViewIfNeeded();
  const box = (await page.locator(".leaflet-container").boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const before = await zoomOf(page);

  await gesture(
    page,
    Array.from({ length: 11 }, (_, i) => [
      { x: cx - 30 - i * 12, y: cy },
      { x: cx + 30 + i * 12, y: cy },
    ]),
  );

  await expect.poll(() => zoomOf(page), { timeout: 5000 }).toBeGreaterThan(before);
});
