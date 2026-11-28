import { expect, test } from "@playwright/test";
import {
  chooseFilter,
  details,
  explorer,
  marker,
  markerPosition,
  markers,
  metricValue,
  openDashboard,
  popupTitle,
  row,
  rows,
  zonePolygons,
} from "./helpers";

test.describe("dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page);
  });

  test("loads the dataset, metrics, markers and zones", async ({ page }) => {
    await expect(metricValue(page, "Total Assets")).toHaveText("40");
    await expect(metricValue(page, "Active Assets")).toHaveText("13");
    await expect(metricValue(page, "Under Maintenance")).toHaveText("14");
    await expect(metricValue(page, "Critical Assets")).toHaveText("13");

    await expect(markers(page)).toHaveCount(40);
    await expect(rows(page)).toHaveCount(40);
    await expect(zonePolygons(page)).toHaveCount(4);
    await expect(page.locator(".zone-label")).toHaveText(["North Zone", "East Zone", "South Zone", "West Zone"]);
    await expect(page.locator("#overview [role=alert], #overview [role=status]")).toHaveCount(0);
  });

  test("searches by name, ID and address", async ({ page }) => {
    const search = page.getByRole("searchbox", { name: "Search assets by name, ID or address" });

    await search.fill("water tank 03");
    await expect(rows(page)).toHaveCount(1);
    await expect(markers(page)).toHaveCount(1);

    await search.fill("GTA-0013");
    await expect(rows(page)).toHaveText([/Water Tank 13/]);

    await search.fill("  sector 2 ");
    await expect(rows(page)).toHaveCount(4);

    await search.fill("no such asset");
    await expect(rows(page)).toHaveCount(0);
    await expect(explorer(page)).toContainText("No assets match your filters.");
  });

  test("combines filters and clears them", async ({ page }) => {
    await chooseFilter(page, "Category", "Street Light");
    await expect(rows(page)).toHaveCount(8);
    await chooseFilter(page, "Status", "Critical");
    await expect(rows(page)).toHaveCount(2);
    await expect(row(page, "GTA-0011")).toBeVisible();
    await expect(row(page, "GTA-0026")).toBeVisible();
    await expect(markers(page)).toHaveCount(2);

    await chooseFilter(page, "Zone", "Outside Defined Zones");
    await expect(rows(page)).toHaveCount(0);

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(rows(page)).toHaveCount(40);
    await expect(markers(page)).toHaveCount(40);
    await expect(page.getByRole("button", { name: "Clear filters" })).toBeDisabled();
  });

  test("filters by each zone using the polygon assignment", async ({ page }) => {
    const expected = { "North Zone": 4, "East Zone": 9, "South Zone": 9, "West Zone": 3, "Outside Defined Zones": 15 };
    for (const [zone, count] of Object.entries(expected)) {
      await chooseFilter(page, "Zone", zone);
      await expect(rows(page)).toHaveCount(count);
    }
  });

  test("selecting a list row selects the marker and shows the details", async ({ page }) => {
    await row(page, "GTA-0003").click();

    await expect(row(page, "GTA-0003")).toHaveAttribute("aria-current", "true");
    await expect(marker(page, "GTA-0003")).toHaveAttribute("stroke", "#ffffff");
    await expect(popupTitle(page)).toHaveText("Water Tank 03");
    await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("Water Tank 03");
    await expect(details(page)).toContainText("GTA-0003");
    await expect(details(page)).toContainText("Water Tank");
    await expect(details(page)).toContainText("Operational");
    await expect(details(page)).toContainText("19.09728° N, 72.89714° E");
    await expect(details(page)).toContainText("Sector 4, Mumbai, Maharashtra");
  });

  test("clicking a marker selects its list row and details", async ({ page }) => {
    await marker(page, "GTA-0020").click();

    await expect(row(page, "GTA-0020")).toHaveAttribute("aria-current", "true");
    await expect(row(page, "GTA-0020")).toBeInViewport();
    await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("Waste Collection Point 20");
    await expect(marker(page, "GTA-0020")).toHaveAttribute("stroke", "#ffffff");
  });

  test("picking the selected asset again re-centres the map after a pan", async ({ page }) => {
    await row(page, "GTA-0010").click();
    await page.waitForTimeout(1200);
    const centred = await markerPosition(page, "GTA-0010");

    const map = (await page.locator(".leaflet-container").boundingBox())!;
    await page.mouse.move(map.x + map.width * 0.8, map.y + map.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(map.x + map.width * 0.5, map.y + map.height * 0.15, { steps: 10 });
    await page.mouse.up();
    const panned = await markerPosition(page, "GTA-0010");
    expect(Math.abs(panned.x - centred.x)).toBeGreaterThan(100);

    await row(page, "GTA-0010").click();
    await expect.poll(() => markerPosition(page, "GTA-0010"), { timeout: 3000 }).toEqual(centred);
  });

  test("a filter that hides the selected asset clears the selection", async ({ page }) => {
    await row(page, "GTA-0003").click();
    await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("Water Tank 03");
    await chooseFilter(page, "Status", "Critical");
    await expect(details(page)).toContainText("Select an asset");
  });

  test("layer switches hide categories and zone boundaries", async ({ page }) => {
    const layersButton = page.getByRole("button", { name: "Layers" });
    await layersButton.click();

    await page.getByRole("switch", { name: "Street Lights" }).click();
    await expect(markers(page)).toHaveCount(32);
    await expect(rows(page)).toHaveCount(40);

    await page.getByRole("switch", { name: "Zone Boundaries" }).click();
    await expect(zonePolygons(page)).toHaveCount(0);
    await expect(page.locator(".zone-label")).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("switch", { name: "Street Lights" })).toBeHidden();
    await expect(layersButton).toBeFocused();

    await row(page, "GTA-0006").click();
    await expect(markers(page)).toHaveCount(40);
    await expect(marker(page, "GTA-0006")).toHaveAttribute("stroke", "#ffffff");
  });

  test("the header's critical list selects an asset hidden by filters", async ({ page }) => {
    await chooseFilter(page, "Category", "Water Tank");
    await page.getByRole("button", { name: "13 critical assets. Show the list" }).click();
    await page.getByRole("menuitem", { name: "CCTV Camera 02" }).click();

    await expect(rows(page)).toHaveCount(40);
    await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("CCTV Camera 02");
  });

  test("an asset can be selected with the keyboard through the list", async ({ page }) => {
    await row(page, "GTA-0001").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(row(page, "GTA-0002")).toHaveAttribute("aria-current", "true");
    await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("CCTV Camera 02");
    await expect(marker(page, "GTA-0002")).toHaveAttribute("stroke", "#ffffff");
  });

  test("map markers share one tab stop, move with arrow keys and select with Enter or Space", async ({ page }) => {
    const focusedAssetId = () =>
      page.evaluate(() => document.activeElement?.getAttribute("data-asset-id") ?? null);

    // Only one marker is in the tab order, so the map is a single stop on the way to the list.
    await expect(page.locator('path.asset-marker[tabindex="0"]')).toHaveCount(1);
    await page.getByRole("button", { name: "Fit all assets" }).focus();
    let reached = false;
    for (let i = 0; i < 5 && !reached; i++) {
      await page.keyboard.press("Tab");
      reached = (await focusedAssetId()) !== null;
    }
    expect(reached, "a marker is in the tab order after the map controls").toBe(true);
    expect(await focusedAssetId()).toBe("GTA-0001");

    // Arrow keys move through the markers in list order, wrapping at the ends.
    await page.keyboard.press("ArrowRight");
    expect(await focusedAssetId()).toBe("GTA-0002");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    expect(await focusedAssetId()).toBe("GTA-0040");

    const target = page.getByRole("button", { name: "Waste Collection Point 20, GTA-0020, Critical" });
    await target.focus();
    await page.keyboard.press("Enter");
    await expect(row(page, "GTA-0020")).toHaveAttribute("aria-current", "true");
    await expect(details(page).getByRole("heading", { level: 3 })).toHaveText("Waste Collection Point 20");
    await expect(popupTitle(page)).toHaveText("Waste Collection Point 20");
    // Selecting re-orders the SVG paths; focus must stay on the marker, which is now the tab stop.
    await expect(target).toBeFocused();
    await expect(target).toHaveAttribute("tabindex", "0");
    await expect(page.locator('path.asset-marker[tabindex="0"]')).toHaveCount(1);

    // One Tab leaves the markers (the popup's close button comes next).
    await page.keyboard.press("Tab");
    expect(await focusedAssetId()).toBeNull();

    await page.getByRole("button", { name: "Water Tank 03, GTA-0003, Operational" }).focus();
    await page.keyboard.press(" ");
    await expect(row(page, "GTA-0003")).toHaveAttribute("aria-current", "true");
  });
});

test("loads and runs the main journey without console errors", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    // Firefox's font sanitizer reports a harmless quirk inside Google's Roboto Mono file; it is
    // about the font binary, not this app.
    if (message.text().includes("downloadable font: glyf: empty gid")) return;
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));

  await openDashboard(page);
  await row(page, "GTA-0003").click();
  await chooseFilter(page, "Status", "Operational");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(rows(page)).toHaveCount(40);
  expect(problems).toEqual([]);
});

test.describe("data problems", () => {
  test("a failed load shows an error, no false metrics, and recovers on retry", async ({ page }) => {
    await page.route("**/data/assets.geojson", (route) => route.fulfill({ status: 404, body: "" }));
    await page.goto("/");

    const alert = page.locator("#overview").getByRole("alert");
    await expect(alert).toContainText("Unable to load the GIS dataset.");
    await expect(alert).toContainText("assets.geojson could not be loaded (HTTP 404).");
    await expect(page.getByText("Not available")).toHaveCount(4);
    await expect(explorer(page)).toContainText("Asset records unavailable");

    await page.unroute("**/data/assets.geojson");
    await alert.getByRole("button", { name: "Retry" }).click();
    await expect(markers(page)).toHaveCount(40);
    await expect(metricValue(page, "Total Assets")).toHaveText("40");
    await expect(alert).toHaveCount(0);
  });

  test("invalid records are skipped and reported while valid ones load", async ({ page }) => {
    await page.route("**/data/assets.geojson", async (route) => {
      const data = await (await route.fetch()).json();
      data.features[0].properties.category = "Bus Stop";
      delete data.features[1].properties.address;
      data.features[2].properties.assetId = "GTA-0004";
      await route.fulfill({ json: data });
    });
    await page.goto("/");

    await expect(markers(page)).toHaveCount(38);
    await expect(metricValue(page, "Total Assets")).toHaveText("38");
    const notice = page.locator("#overview").getByRole("status");
    await expect(notice).toContainText("2 GeoJSON records were skipped");
    await notice.getByText(/records were skipped/).click();
    await expect(notice).toContainText('GTA-0001: unknown category "Bus Stop"');
    await expect(notice).toContainText("GTA-0004: duplicate assetId");

    const search = page.getByRole("searchbox", { name: /Search assets/ });
    await search.fill("mumbai");
    await expect(rows(page)).toHaveCount(37); // the record without an address cannot match
    await search.fill("");
    await row(page, "GTA-0002").click();
    await expect(details(page)).toContainText("Not recorded");
  });

  test("an empty dataset is reported honestly", async ({ page }) => {
    await page.route("**/data/assets.geojson", (route) =>
      route.fulfill({ json: { type: "FeatureCollection", features: [] } }),
    );
    await page.goto("/");
    await expect(page.locator("#overview").getByRole("status")).toContainText("contains no valid asset records");
    await expect(explorer(page)).toContainText("No assets in the dataset");
    await expect(metricValue(page, "Total Assets")).toHaveText("0");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("runs no animations and still selects and centres assets", async ({ page }) => {
    await openDashboard(page);
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === "running").length,
    );
    expect(running).toBe(0);

    await row(page, "GTA-0003").click();
    await expect(popupTitle(page)).toHaveText("Water Tank 03");
    await expect(marker(page, "GTA-0003")).toBeInViewport();
  });
});

test.describe("responsive layout", () => {
  for (const width of [320, 360]) {
    test(`the search placeholder fits without an ellipsis at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openDashboard(page);
      const { needed, available } = await explorer(page)
        .getByRole("searchbox")
        .evaluate((input: HTMLInputElement) => {
          const style = getComputedStyle(input);
          const context = document.createElement("canvas").getContext("2d")!;
          context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          return {
            needed: context.measureText(input.placeholder).width,
            available: input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
          };
        });
      expect(needed).toBeLessThanOrEqual(available);
    });
  }

  for (const width of [360, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openDashboard(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
      await expect(page.locator("#map")).toBeVisible();
      await expect(explorer(page)).toBeVisible();

      await row(page, "GTA-0003").click();
      const popup = page.locator(".leaflet-popup");
      await expect(popup).toBeVisible();
      const [popupBox, mapBox] = await Promise.all([popup.boundingBox(), page.locator("#map").boundingBox()]);
      expect(popupBox!.x).toBeGreaterThanOrEqual(mapBox!.x);
      expect(popupBox!.x + popupBox!.width).toBeLessThanOrEqual(mapBox!.x + mapBox!.width);
      expect(popupBox!.y).toBeGreaterThanOrEqual(mapBox!.y);
    });
  }
});
