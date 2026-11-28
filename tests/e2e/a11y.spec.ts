import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openDashboard, row } from "./helpers";

async function axe(page: Page, disabledRules: string[] = []) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .disableRules(disabledRules)
    .analyze();
  return violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(" ")) }));
}

/*
  In Playwright's Firefox, the two axe rules that compute a control's accessible name (button-name,
  label-content-name-mismatch) crash the page's content process when they check the switches or
  options inside UI SDK's open (top-layer) popups. The page itself stays stable and
  usable in Firefox with those popups open; only axe's inspection crashes, and a minimal popover
  page does not reproduce it. Firefox runs every other rule there; these two are still checked in
  the same states by the Chromium and WebKit projects.
*/
const popupRuleWorkaround = (browserName: string) => (browserName === "firefox" ? ["button-name", "label-content-name-mismatch"] : []);

test.describe("accessibility (axe)", () => {
  test("dashboard after loading", async ({ page }) => {
    await openDashboard(page);
    expect(await axe(page)).toEqual([]);
  });

  test("with an asset selected", async ({ page }) => {
    await openDashboard(page);
    await row(page, "GTA-0003").click();
    await expect(page.locator(".leaflet-popup")).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });

  test("with the layers popover open", async ({ page, browserName }) => {
    await openDashboard(page);
    await page.getByRole("button", { name: "Layers" }).click();
    await expect(page.getByRole("switch", { name: "Street Lights" })).toBeVisible();
    expect(await axe(page, popupRuleWorkaround(browserName))).toEqual([]);
  });

  test("with a filter list open", async ({ page, browserName }) => {
    await openDashboard(page);
    await page.locator("#assets").getByRole("combobox", { name: "Status" }).click();
    await expect(page.getByRole("option", { name: "Critical" })).toBeVisible();
    expect(await axe(page, popupRuleWorkaround(browserName))).toEqual([]);
  });

  test("in the load-error state", async ({ page }) => {
    await page.route("**/data/assets.geojson", (route) => route.fulfill({ status: 500, body: "" }));
    await page.goto("/");
    await expect(page.locator("#overview").getByRole("alert")).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });
});

test("headings and landmarks give a usable outline", async ({ page }) => {
  await openDashboard(page);
  const headings = await page.locator("h1, h2, h3").evaluateAll((els) =>
    els.map((el) => `${el.tagName}:${el.textContent?.trim()}`),
  );
  expect(headings.slice(0, 2)).toEqual(["H1:City Asset Intelligence", "H2:Key metrics"]);
  expect(headings).toEqual(expect.arrayContaining(["H2:Asset Map", "H2:Asset Details", "H2:Asset Explorer"]));
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
});

test("keyboard focus is always visible and returns to the trigger after Escape", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "keyboard check runs on desktop");
  await openDashboard(page);
  await page.locator("body").focus();

  for (let i = 0; i < 18; i++) {
    await page.keyboard.press("Tab");
    const visible = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return true;
      const target = el.closest("[data-slot=input-group]") ?? el;
      const style = getComputedStyle(target);
      return (style.outlineStyle !== "none" && style.outlineWidth !== "0px") || style.boxShadow !== "none";
    });
    expect(visible, `focus indicator on tab stop ${i + 1}`).toBe(true);
  }

  const trigger = page.locator("#assets").getByRole("combobox", { name: "Zone" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(trigger).toBeFocused();
});
