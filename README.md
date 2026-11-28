# GeoTrack — City Asset Intelligence

GeoTrack is a GIS dashboard for exploring city infrastructure assets on a map. It loads a GeoJSON dataset of 40 assets and 4 geographic zones, works out which zone each asset sits in, and shows status metrics, an interactive Leaflet map and a searchable asset list. The map and the list stay in sync.

Built as the Rotten Grapes Pvt. Ltd. frontend engineering assignment.

**Live app:** <https://geotrack-city.vercel.app>

## Assignment objective

Build a web dashboard that visualises, explores and manages geographically distributed city assets:

- an interactive GIS map with asset markers, marker details, geographic zones and layer controls
- dashboard metrics: total, active, under maintenance and critical assets
- an asset management interface with categories, search, filters, an asset list, and map/list synchronisation
- Next.js App Router, TypeScript, Tailwind CSS, UI SDK and Leaflet

## Screenshots

| Overview | Asset selected | Mobile (390 px) |
| --- | --- | --- |
| ![Dashboard overview](docs/screenshots/desktop.png) | ![An asset selected on the map and in the list](docs/screenshots/asset-selected.png) | ![Mobile layout](docs/screenshots/mobile.png) |

The screenshots were taken from the deployed site in headless Chrome.

## Technology stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS 4 plus the shared component styles in `app/ui.css` |
| UI components | `@ui-sdk/react` (menu, select, popover, switch, tooltip, meter, input, button) |
| Map | Leaflet 1.9 through React Leaflet 5, OpenStreetMap raster tiles |
| Icons | lucide-react |
| Testing | Vitest, React Testing Library and jsdom (unit and component); Playwright with axe-core (browser and accessibility) |

There is no backend, database or state-management library.

## Features implemented

- **Metrics:** total, active (operational), under-maintenance and critical counts, each with its share of the total. A failed load shows "—" (not available), never a false zero.
- **Map:** markers coloured by status, the 4 zone polygons with labels, zoom, fit-to-data and a scale bar. On touch screens one finger scrolls the page and two fingers move the map.
- **Marker details:** a short popup (name, ID, status) at every screen width, plus the full record in the Asset Details card.
- **Layer controls:** show or hide each asset category and the zone boundaries.
- **Search:** by name, asset ID or address. Case-insensitive, partial match, surrounding spaces ignored.
- **Filters:** category, status and zone, combinable with each other and with search, plus one Clear button.
- **Map/list sync:** picking a list row flies the map to the asset. Clicking a marker selects and scrolls to its row. Picking the same asset again re-centres the map.
- **Critical assets menu:** a header menu shows network health, critical assets per zone, and the list of critical assets. Picking one selects it on the map.
- **Data validation:** each GeoJSON feature is checked on its own. Invalid records are skipped and listed, and valid records still load.
- **States:** loading, load error (with retry), empty dataset, partial dataset, no filter results and no selection all have their own message.
- **Tests:** 77 unit and component tests and 137 browser test runs across Chromium (desktop, phone, tablet), Firefox and WebKit (136 run, 1 desktop-only keyboard check is skipped on the phone profile), including axe accessibility scans, keyboard use of the map and touch gestures.

## Project structure

```text
app/
  layout.tsx            fonts, metadata, global styles
  page.tsx              renders <Dashboard />
  error.tsx             error boundary for unexpected render errors
  globals.css           theme tokens, Leaflet theming, hero artwork, animations
  ui.css                shared styles for every UI SDK part (by data-slot)
components/
  dashboard/            client root (dashboard.tsx), hero heading, data notice, metric cards
  layout/               header, navigation, critical-assets menu
  map/                  map panel, Leaflet map (browser-only), markers, zones, map controls
  assets/               asset explorer (list), filters, details card, empty state
  layers/               layer visibility popover
  ui/                   Panel and shared pill class names
hooks/
  use-geo-data.ts       loads the dataset once, exposes loading / error / ready and retry
  use-count-up.ts       one-off count-up of metric numbers
  use-media-query.ts    matchMedia via useSyncExternalStore
lib/
  data.ts               fetching, GeoJSON validation, zone assignment, KPI totals
  geo-utils.ts          point-in-polygon and [lng, lat] → [lat, lng]
  filters.ts            search and filter logic
  constants.ts          option lists, default filters and layers, status colours
  format.ts             date and coordinate formatting
types/asset.ts          domain types
tests/
  unit/                 Vitest: data validation, geo utilities, filters, metrics, components
  e2e/                  Playwright: user journeys, data failures, responsive, touch, accessibility
scripts/vitest.mjs      starts Vitest from the real-cased path (Windows fix, see Tests)
public/data/            assets.geojson, zones.geojson (the supplied dataset)
public/assets/brand/    Rotten Grapes logo and terrain artwork
docs/screenshots/       README images
```

## Getting started

Requires Node.js 20.9 or newer (Next.js 16 minimum) and npm.

```bash
git clone https://github.com/jo-ltk/geotrack-city.git
cd geotrack-city
npm install
npm run dev
```

Then open <http://localhost:3000>.

### Production build

```bash
npm run build
npm start
```

`npm start` serves the build on <http://localhost:3000>. The page is prerendered as static HTML; the dataset loads in the browser from `/data/*.geojson`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | development server on port 3000 |
| `npm run build` / `npm start` | production build / serve it |
| `npm run typecheck` | `next typegen` (route and layout types) then `tsc --noEmit`, so it also works on a fresh clone |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm test` | unit and component tests (Vitest) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | browser tests (Playwright); builds the app and serves it on port 3100 |
| `npm run check` | typecheck, lint, unit tests and build, in that order |

No environment variables or API keys are needed.

## Tests

```bash
npm test                          # 77 unit and component tests, about 5 s
npx playwright install chromium firefox webkit   # once, if Playwright has no browsers yet
npm run test:e2e                  # 137 browser test runs (1 skipped by design); builds first
npx playwright test --project=desktop --project=mobile --project=tablet   # Chromium only, about 2 min
PLAYWRIGHT_BASE_URL=https://geotrack-city.vercel.app npx playwright test   # against the live site
```

**Unit and component tests** (`tests/unit`, jsdom):

| Area | What is covered |
| --- | --- |
| Data validation (`data.test.ts`) | The supplied files load as 40 assets and 4 zones with zone counts 4/9/9/3/15 and totals 40/13/14/13. Field mapping. Missing optional fields stay `null`. Rejection of: missing ID or name, unknown category or status, invalid coordinates, wrong geometry, duplicate IDs, open or short polygons, unknown or duplicate zones. Partial datasets, empty datasets, HTTP errors, network errors, invalid JSON, and files that aren't a FeatureCollection. |
| Geo utilities (`geo-utils.test.ts`) | `[lng, lat]` to `[lat, lng]`, point in polygon with holes, the edge rule, a point in each real zone, points outside every zone |
| Filters (`filters.test.ts`) | Search by name, ID and address; case, whitespace and missing address; category, status and zone, separately and combined; clearing; layer visibility |
| Components (`components.test.tsx`) | Explorer loading, error with retry, empty-dataset and no-match states, row selection, search input and Clear. Data notice error, empty and partial states. Metric cards showing values, loading, and "Not available" instead of zero, plus the count-up reaching the real value. Layer switches named and reporting changes. |

**Browser tests** (`tests/e2e`): Chromium "desktop" at 1440 x 900, "mobile" (Pixel 7) and "tablet" (Galaxy Tab S4) touch profiles, plus "firefox" and "webkit" at 1440 x 900 running the desktop specs. On Windows, run Firefox and WebKit with `--workers=1`: three parallel WebKit pages starve each other and time out (about 6 minutes serially for both).

- **Journeys:** load and metrics, search, combined filters and Clear, each zone filter, list to map selection with details and popup, marker to list selection, re-centring after a pan, filters clearing a hidden selection, layer switches, the header's critical list, keyboard selection through the list, keyboard use of the map markers (one tab stop, arrow keys, Enter and Space), and no console errors.
- **Data failures:** a 404 with recovery through Retry, invalid records skipped and reported, an empty dataset.
- **Reduced motion:** no running animations, and selection still works.
- **Responsive:** no horizontal overflow at 11 widths from 360 to 1920 px, with the popup inside the map at each. The search placeholder fits without an ellipsis at 320 and 360 px.
- **Touch:** the mobile menu, tapping rows and markers, filters, search and layer switches, one-finger page scroll over the map, and two-finger pinch zoom.
- **Accessibility:** axe (WCAG 2.2 AA plus best practices) in five states: loaded, asset selected, layers popover open, filter list open, load error. Also the heading outline, focus visibility on the first 18 tab stops, and focus returning to the trigger after Escape.

**Windows note:** `npm test` runs Vitest through `scripts/vitest.mjs`. In a shell opened at a lowercase drive path such as `d:\...` (VS Code does this), plain `npx vitest` loads Vitest twice and fails with "failed to find the current suite". The script starts it from the real-cased path.

## GIS dataset

The dataset is in `public/data/` and is used unchanged.

| File | Features | Contents |
| --- | --- | --- |
| `assets.geojson` | 40 `Point` features | 8 each of Street Light, CCTV Camera, Water Tank, Public Park and Waste Collection Point. 13 Operational, 14 Maintenance, 13 Critical. |
| `zones.geojson` | 4 `Polygon` features | North Zone, East Zone, South Zone, West Zone |

### GeoJSON structure

```json
{
  "type": "Feature",
  "geometry": { "type": "Point", "coordinates": [72.825451, 19.088548] },
  "properties": {
    "assetId": "GTA-0001",
    "name": "Street Light 01",
    "category": "Street Light",
    "status": "Maintenance",
    "installationDate": "2020-02-15",
    "address": "Sector 2, Mumbai, Maharashtra",
    "description": "Mock street light asset record for the GeoTrack assessment."
  }
}
```

Zone features have a `Polygon` geometry and `zoneId`, `name` and `description` properties.

### Coordinate system

GeoJSON stores positions as `[longitude, latitude]` (WGS 84). Leaflet expects `[latitude, longitude]`. The app keeps the GeoJSON order everywhere in its own data. It converts only when handing positions to Leaflet, through `toLatLng` in `lib/geo-utils.ts`. Swapping the order would read `[72.83, 19.09]` as 72.83° N, 19.09° E and put the Mumbai assets in the Barents Sea north of Norway, so the conversion happens in exactly one place.

### Geographic zone assignment

An asset's zone is **calculated from the polygons**, not read from a property:

1. `pointInPolygon` (`lib/geo-utils.ts`) runs a ray-casting test on the polygon's outer ring and excludes any holes.
2. `findZone` returns the first zone containing the point.
3. A point inside no polygon is assigned `outside` and listed as **Outside Defined Zones**.

What the supplied data actually contains (checked against the files):

- **15 of the 40 assets are outside every zone polygon.** Calculated zones: North 4, East 9, South 9, West 3, Outside 15.
- **The zones do not overlap.** They are four axis-aligned rectangles with gaps between them (longitude 72.8757–72.8797 and latitude 19.066–19.086), so "first match" never has to choose.
- **Boundaries:** ray casting gives no guarantee for a point exactly on an edge. For these rectangles a point on the west or south edge counts as inside, and on the east or north edge as outside. No asset lies exactly on an edge.
- **Zone names do not match their positions on the map:**

  | Name | Position |
  | --- | --- |
  | North Zone | north-west rectangle |
  | East Zone | north-east rectangle |
  | South Zone | south-west rectangle |
  | West Zone | south-east rectangle |

  The app shows the names exactly as given in `zones.geojson`; it does not rename or move them.

### Data validation

`lib/data.ts` checks the files with plain TypeScript guards; for two small files a validation library was not worth adding.

- **The whole file must be a GeoJSON `FeatureCollection`.** A missing file, an HTTP error, invalid JSON or the wrong top-level shape is a load error.
- **Each feature is checked on its own.** It is rejected, with a reason, when:
  - the geometry is not a `Point` (assets) or a closed `Polygon` with at least four positions (zones)
  - a coordinate is not a finite number, or falls outside the range −180..180 longitude / −90..90 latitude
  - `assetId` or `name` is missing
  - `category` or `status` is not one of the supported values (an unknown value is never mapped to a guess)
  - the `assetId` or zone name duplicates an earlier record (the first one is kept)
- **Optional properties** (`address`, `description`, `installationDate`) may be missing. They are stored as `null`, shown as "Not recorded", and never filled in.
- **Rejected records are reported.** They are listed in a warning above the metrics, which use only the valid records, and logged with `console.warn` in development.

## KPI calculation

`calculateTotals` counts the validated assets:

- **Total Assets:** all valid assets
- **Active Assets:** status `Operational`
- **Under Maintenance:** status `Maintenance`
- **Critical Assets:** status `Critical`

Each percentage is that count divided by the total. Metrics always describe the whole dataset, not the current filter.

## Search and filtering

`matchesFilters` in `lib/filters.ts` applies every active condition together (AND):

- category, status and zone must equal the selected value, unless that filter is set to "All"
- the search text is trimmed, lower-cased and matched as a substring of the name, asset ID or address; a missing address simply doesn't match

The list shows every asset that passes the filters. The map shows the same assets, minus any whose category layer is switched off.

## Map/list synchronisation

`Dashboard` keeps the selection as `{ id, request }`. `request` goes up by one on every pick, including a pick of the asset that is already selected.

- **List row click:** selects the asset, turns its category layer back on if it was hidden, and flies the map to it. Below 1024 px the details card is also scrolled into view.
- **Marker click:** goes through the same `selectAsset` function. The list highlights the row and scrolls it into view.
- **Re-centring:** `FlyToSelected` re-runs whenever `request` changes. Picking the same asset after panning away therefore re-centres it.
- **Hidden selections:** a selection is cleared as soon as a filter or layer change hides its asset, so the details card never describes something that isn't shown.

## Layer controls

The Layers popover has one switch per asset category plus Zone Boundaries. Category layers hide markers only. The list still shows those assets, and picking one turns its layer back on.

## State management

All dashboard state lives in one client component, `components/dashboard/dashboard.tsx`, and flows down as props:

| State | Owner |
| --- | --- |
| dataset (loading / error / ready, with retry) | `useGeoData()`, called once |
| filters | `useState` in `Dashboard` |
| layer visibility | `useState` in `Dashboard` |
| selection `{ id, request }` | `useState` in `Dashboard` |
| filtered results, visible markers, totals | derived with `useMemo` |

The header is rendered by `Dashboard`, so the critical-assets menu receives the data and an `onSelectAsset` callback like any other child. The map reads the details card's position through a ref passed from `Dashboard`, to keep its popup clear of that card. Map controls reach the Leaflet instance through a small controller object handed up by `MapControls`.

For 40 assets and one page, React state and props are enough; Context, Redux or Zustand would add indirection without solving a problem.

## Error handling

| Situation | What the user sees |
| --- | --- |
| Loading | skeleton metrics, "Loading geographic data…" on the map and in the list |
| Missing file / HTTP error / invalid JSON / network failure | a "Unable to load the GIS dataset" alert stating which file failed, plus a **Retry** button. Metrics show "—". |
| Dataset loads with zero valid assets | "The dataset loaded but contains no valid asset records." Metrics show 0, which is true. |
| Some records invalid | a warning with the number of skipped records and an expandable list of reasons |
| Filters match nothing | "No assets match your filters." |
| No asset selected | "Select an asset" prompt in the details card |
| Unexpected render error | `app/error.tsx`: a short message with **Try again** and **Reload page**, and no stack trace |

## Responsive implementation

The layout was checked at 360, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1536 and 1920 px wide, with no horizontal overflow at any width.

- **Below 768 px (`md`):** navigation collapses into a menu.
- **Below 640 px (`sm`):** metric cards form a 2 × 2 grid so the map is reached quickly.
- **Below 1024 px (`lg`):** map, details card and list stack vertically.
- **From 1024 px:** the list sits beside the map and the details card floats along the map's bottom edge.
- **Container queries** lay out the details card and the filter row by their own width. Below 36 rem Category gets its own row, so long values like "Waste Collection Point" aren't cut off.
- **Leaflet resizing:** Leaflet only listens to window resizes, so a `ResizeObserver` calls `invalidateSize` when the map's container changes size.
- **Reduced motion:** with `prefers-reduced-motion`, every decorative animation and every map fly-to animation is turned off. A browser test checks that no animation runs.
- **Small phones:** metric cards keep their short descriptions in smaller type. The search placeholder is "Name, ID or address" (the magnifier icon says "search"), which fits without an ellipsis down to 320 px (a browser test measures it at 320 and 360 px). The field's accessible label keeps the full wording, "Search assets by name, ID or address".

## Technical decisions

- **React Leaflet over MapLibre:** the map needs raster tiles, circle markers and four polygons. Leaflet does that with a small API and no WebGL or style JSON, and React Leaflet lets markers be ordinary React components.
- **Browser-only map:** Leaflet touches `window` when imported, so the map is loaded with `next/dynamic` and `ssr: false` (`components/map/asset-map-loader.tsx`). The rest of the page still prerenders.
- **Client-side data loading:** the GeoJSON files are fetched from `public/` in the browser. Reading them on the server would remove the loading state. But the loading, error and retry paths are part of what the dashboard must handle for a real data source, and the files can be replaced without a rebuild.
- **Circle markers:** SVG circle markers rather than icon images, so status colour, selection outline and the larger touch hit-area are plain style options.
- **Popup kept short:** the popup only confirms which marker was picked, and the details card holds the full record. That avoids two copies of the same information competing for space on small maps.
- **Testing split:** logic and components are tested in jsdom, which is fast but can't draw Leaflet or position popups. Anything involving the map, layout, touch or real focus runs in Playwright against the production build.
- **Shared styling:** UI SDK parts are styled once in `app/ui.css` by `data-slot`. Repeated colours are theme tokens in `globals.css` (`--color-pill`, `--color-critical` and so on), and the joined-pill look lives in `components/ui/pill.ts`.

## Accessibility

- **Keyboard:** every control is reachable by keyboard with a visible focus indicator (checked by a browser test). Menus, popovers and selects close with Escape and return focus to their trigger (UI SDK; tested for the Layers popover and the Zone select).
- **Map markers:** each marker is a named button ("Water Tank 03, GTA-0003, Operational"). All 40 share **one tab stop** (the selected marker, or else the first), so getting past the map takes one Tab, not 40. The arrow keys move between markers in list order, Enter or Space selects (through the marker's own click handler, so it behaves exactly like a click), a focused marker is panned into view, and focus stays on the marker when selecting brings it to the front. The focus ring is an accent outline plus a thicker accent stroke. The map panel explains these keys in visually hidden text. The **Asset Explorer** remains a second route: every asset is also a named button there. The map container itself is focusable too, and Leaflet's arrow-key panning and +/- zoom work on it.
- **Structure:** one h1, h2 per section (including a visually hidden "Key metrics"), h3 per card. Header, navigation and main landmarks; named regions for metrics, map, details and explorer.
- **Announcements:** the result count is a polite live region. A load error is `role="alert"`; a partial or empty dataset is `role="status"`. Metric values are exposed as plain numbers, and share cards as `meter` elements. The details card is a term/definition list in a focusable group, so it can be scrolled by keyboard when it overflows.
- **Automated checks:** axe reports 0 violations in the five states listed under Tests, in Chromium (desktop, phone and tablet), WebKit and Firefox. In Firefox the two popup states skip `button-name` and `label-content-name-mismatch`, because those two rules crash Playwright's Firefox page there (see the comment in `tests/e2e/a11y.spec.ts`); the other engines check them in the same states. Lighthouse accessibility scored 100 (mobile and desktop) in the earlier audit; it was not re-run after this pass.
- **What was not done:** the accessibility tree was inspected with Playwright's ARIA snapshot, but no real screen reader (NVDA, VoiceOver, TalkBack) was used and no physical touch device was tested.

## Performance

These numbers were measured on the deployed site and the local production build.

- **Real traces (Chrome DevTools protocol, first 12 s after navigation):**
  - Desktop, no throttling: about 150 ms total blocking time.
  - Phone profile with 4x CPU throttling: about 2.8-3.1 s, mostly React hydration and render, Leaflet start-up, and style and layout while data and tiles arrive.
- **Lighthouse 13.6 (production):**
  - Accessibility 100, SEO 100, best practices 100 desktop / 96 mobile (the mobile point lost is the supplied 238 px logo being low-resolution for a 2.6x screen).
  - CLS at most 0.009. FCP 0.4 s desktop / 1.2 s mobile. LCP 1.3-1.4 s desktop.
  - The performance score varied from 44 to 69 between identical runs. In this test environment Lighthouse records a single unattributable task of exactly 10,000 ms that never appears in direct DevTools traces, so those scores are not a reliable measure here.
- **Changes made because of measurements:**
  - The metric count-up writes to the DOM instead of re-rendering four cards every frame. This also fixed a first frame that could show a negative number.
  - The hero contour artwork no longer re-renders on every dashboard update.
  - Only every third contour line animates, and none while the hero is off screen.
  - No blur sits over the animated layer.
  - Phones (below 48 rem) show the contour dashes without the marching motion. Animating `stroke-dashoffset` repaints on the main thread every frame; switching it off cut about 300 ms of paint during a throttled phone start-up. Wider screens keep the motion.
  - Leaflet's chunk starts downloading when the dashboard mounts, in parallel with the GeoJSON, instead of after the data arrives.
  - The page preconnects to `tile.openstreetmap.org`, so the first tiles don't also wait for DNS and TLS.
- **Before/after the final pass** (original commit and final code built locally and measured alternately in three rounds; Pixel 7 profile, 4x CPU throttling; median of the three round medians):

  | Measure | Before | After |
  | --- | --- | --- |
  | Time to all 40 markers (CPU throttling only) | 4.44 s | 3.72 s |
  | Main-thread paint in the first 6 s | 1104 ms | 735 ms |
  | Main-thread style recalculation in the first 6 s | 1261 ms | 995 ms |
  | Time to all 40 markers (plus Slow 4G network) | 5.94 s | 5.38 s |
  | First map tile (plus Slow 4G network) | 6.42 s | 5.84 s |
  | Initial JavaScript, gzipped | 291.4 kB | 291.5 kB |

  FCP, LCP and CLS did not change. Total blocking time was lower in every CPU-only round (1038 ms to 929 ms at the median), but it varies a lot between runs, so it isn't claimed as a firm gain.
- **Tried and dropped:** preloading the two GeoJSON files with `<link rel="preload">` made no measurable difference, and WebKit doesn't reuse a preloaded `fetch`, so Safari would have downloaded the files twice.
- **Kept on purpose:**
  - The supplied terrain SVGs and contour artwork are brand assets.
  - Six elements use `backdrop-filter`. Four sit over static artwork or small areas; the floating details card and map overlays blur map tiles during panning.

## Known assumptions and limitations

- **The zone names don't match the map positions** described above; the app shows them as supplied.
- **OpenStreetMap tiles:** the map loads tiles directly from `tile.openstreetmap.org` with attribution. That suits a demo; production traffic should use a tile provider or self-hosted tiles that permit the expected usage.
- **Metrics vs filters:** the metrics always cover the whole dataset; they don't follow the active filters.
- **Scaling:** the dataset is loaded in full and filtered in the browser. That is right for 40 assets. Tens of thousands would need marker clustering or canvas/WebGL rendering, a spatial index instead of a linear point-in-polygon scan, server-side filtering and a virtualised list.
- **Testing gaps:** there was no real screen reader and no physical phone or tablet. Phone and tablet behaviour comes from Chromium's device and touch emulation. Firefox and Safari coverage uses Playwright's Firefox and WebKit engines on Windows; WebKit is the engine behind Safari but is not Safari itself, and there was no run on macOS or iOS.

## Deployment

**Production:** <https://geotrack-city.vercel.app>

Hosted on Vercel (project `geotrack-city`, Next.js preset, `npm run build`, Node 26.x). There are no environment variables and no server-side data access. The GIS files ship as static files from `public/data/`, and map tiles come from OpenStreetMap.

The Playwright suite passes against the production URL (desktop and mobile projects).

## Repository

GitHub: <https://github.com/jo-ltk/geotrack-city>
