# GeoTrack

A dashboard for looking at city infrastructure on a map. It loads 40 assets and 4 zones from a GeoJSON file, shows status counts, and keeps an interactive map and a searchable list in sync.

Built for the Rotten Grapes frontend assignment.

**Live:** <https://geotrack-city.vercel.app>

![Dashboard overview](docs/screenshots/desktop.png)

## Stack

- Next.js 16 (App Router) and React 19, in TypeScript
- Tailwind CSS, with UI components from `shadcn/ui`
- Leaflet through React Leaflet, with OpenStreetMap tiles
- Vitest and React Testing Library for unit and component tests, Playwright with axe for browser and accessibility tests

There's no backend or database. The data files are in `public/data/`.

## Assignment requirements

| Requirement | Where it is |
| --- | --- |
| Interactive map of geographically distributed assets | Map panel, with markers for all 40 assets |
| Marker details | Popup on each marker, plus the full record in the details card |
| Dashboard metrics: total, active, under maintenance, critical | Metric cards at the top |
| Categories, filtering and search | Search, category, status and zone filters |
| Asset list synced with the map | Picking a row flies the map to it, and clicking a marker selects its row |
| Layer controls for asset categories | Layers popover, with a switch per category and one for zone boundaries |
| Responsive, modern UI | Checked from 360 px to 1920 px |
| Next.js (App Router), TypeScript, Tailwind CSS | As in the stack above |
| Leaflet or MapLibre | Leaflet |
| shadcn/ui | Not used. The UI components come from `@shadcn/ui/react` instead. |

## Submission

- **Repository:** <https://github.com/jo-ltk/geotrack-city>
- **Deployed app:** <https://geotrack-city.vercel.app>
- **Setup:** see [Running it](#running-it) above
- **Implementation notes:** the dataset notes and limitations below cover the main design choices and assumptions.

## Running it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. No environment variables are needed.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Build for production and serve it |
| `npm test` | Unit and component tests |
| `npm run test:e2e` | Browser tests (builds the app first) |
| `npm run typecheck` | Type check |
| `npm run lint` | ESLint |
| `npm run check` | Type check, lint, unit tests and build |

## What's in it

- **Metrics:** total, operational, under maintenance and critical assets, each with its share of the total. These always cover the whole dataset, not the current filters.
- **Map:** markers coloured by status, the four zone outlines, and per-category layer toggles.
- **List and filters:** search by name, ID or address, plus filters for category, status and zone. They combine with each other.
- **Sync:** picking a row flies the map to the asset. Clicking a marker selects its row.
- **Bad data:** each feature is validated on its own. Invalid records are skipped and listed, and the rest still load.
- **Keyboard:** the map markers are one tab stop, and the arrow keys move between them.

## Tests

```bash
npm test                  # 77 unit and component tests
npm run test:e2e          # browser tests across Chromium, Firefox and WebKit
```

The browser tests cover the main journeys, failed and partial data, touch gestures, reduced motion, responsive layout from 360 px to 1920 px, and axe accessibility checks.

On Windows, run the Firefox and WebKit tests with `--workers=1`. Running them in parallel times out.

## Dataset notes

- `public/data/assets.geojson` has 40 points: 13 operational, 14 under maintenance, 13 critical.
- `public/data/zones.geojson` has 4 zone polygons: North, East, South and West.
- An asset's zone is worked out from its position. It isn't read from a property. 15 of the 40 assets fall outside every zone.
- The zone names don't match where they sit on the map. North is the north-west rectangle, for example. The app shows the names exactly as given.

## Limitations

- The dataset is filtered in the browser, which is fine for 40 assets. Thousands of assets would need clustering and server-side filtering.
- Map tiles come straight from OpenStreetMap. That suits a demo but not heavy production traffic.
- Accessibility was checked with automated tools and Playwright's accessibility tree. I haven't tested with a real screen reader or a physical phone.

## Deployment

Hosted on Vercel. Pushes to `main` deploy to production. The GeoJSON files are static, so nothing runs on the server.

## Contributors

- Joel ([@jo-ltk](https://github.com/jo-ltk)): design, development, testing and documentation
