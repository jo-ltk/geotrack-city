import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AssetExplorer } from "@/components/assets/asset-explorer";
import { DataNotice } from "@/components/dashboard/data-notice";
import { MetricsGrid } from "@/components/dashboard/metrics-grid";
import { LayerControls } from "@/components/layers/layer-controls";
import { DEFAULT_FILTERS, DEFAULT_LAYER_VISIBILITY } from "@/lib/constants";
import type { AssetFilters } from "@/types/asset";
import { makeAsset } from "./fixtures";

const assets = [
  makeAsset({ id: "GTA-0001", name: "Street Light 01" }),
  makeAsset({ id: "GTA-0002", name: "CCTV Camera 02", category: "cctv-camera", status: "critical" }),
];

function renderExplorer(props: Partial<Parameters<typeof AssetExplorer>[0]> = {}) {
  const handlers = { onFiltersChange: vi.fn(), onSelect: vi.fn(), onRetry: vi.fn() };
  render(
    <AssetExplorer
      status="ready"
      datasetSize={assets.length}
      results={assets}
      filters={DEFAULT_FILTERS}
      selectedId={null}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}

describe("AssetExplorer", () => {
  it("lists every result as a button and reports the count", () => {
    renderExplorer();
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("button")).toHaveLength(2);
    expect(screen.getByText("results")).toBeInTheDocument();
  });

  it("selects an asset when its row is clicked and marks the selected row", async () => {
    const { onSelect } = renderExplorer({ selectedId: "GTA-0002" });
    await userEvent.click(screen.getByRole("button", { name: /Street Light 01/ }));
    expect(onSelect).toHaveBeenCalledWith("GTA-0001");
    expect(screen.getByRole("button", { name: /CCTV Camera 02/ })).toHaveAttribute("aria-current", "true");
  });

  it("passes typed search text up as a filter change", async () => {
    const { onFiltersChange } = renderExplorer();
    await userEvent.type(screen.getByRole("searchbox", { name: "Search assets by name, ID or address" }), "x");
    expect(onFiltersChange).toHaveBeenLastCalledWith({ ...DEFAULT_FILTERS, query: "x" });
  });

  it("disables Clear while no filter is active", () => {
    renderExplorer();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeDisabled();
  });

  it("resets search and filters to the defaults with Clear", async () => {
    const active: AssetFilters = { ...DEFAULT_FILTERS, status: "critical", query: "cam" };
    const { onFiltersChange } = renderExplorer({ filters: active, results: [assets[1]] });
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onFiltersChange).toHaveBeenCalledWith(DEFAULT_FILTERS);
  });

  it("shows a loading state", () => {
    renderExplorer({ status: "loading", results: [], datasetSize: 0 });
    expect(screen.getByText("Loading geographic data…")).toBeInTheDocument();
  });

  it("shows an error state with a working Retry button", async () => {
    const { onRetry } = renderExplorer({ status: "error", results: [], datasetSize: 0 });
    expect(screen.getByText("Asset records unavailable")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("distinguishes an empty dataset from filters that match nothing", () => {
    renderExplorer({ results: [], datasetSize: 0 });
    expect(screen.getByText("No assets in the dataset")).toBeInTheDocument();
    expect(screen.queryByText("No assets match your filters.")).not.toBeInTheDocument();
  });

  it("explains when filters match nothing", () => {
    renderExplorer({ results: [], filters: { ...DEFAULT_FILTERS, query: "zzz" } });
    expect(screen.getByText("No assets match your filters.")).toBeInTheDocument();
  });
});

describe("DataNotice", () => {
  it("renders nothing while loading or when the data is clean", () => {
    const { container, rerender } = render(<DataNotice data={{ status: "loading" }} onRetry={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<DataNotice data={{ status: "ready", assets, zones: [], rejected: [] }} onRetry={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("announces a load error with its cause and retries", async () => {
    const onRetry = vi.fn();
    render(<DataNotice data={{ status: "error", message: "assets.geojson is not valid JSON." }} onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load the GIS dataset.");
    expect(screen.getByRole("alert")).toHaveTextContent("assets.geojson is not valid JSON.");
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("reports an empty dataset", () => {
    render(<DataNotice data={{ status: "ready", assets: [], zones: [], rejected: [] }} onRetry={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("contains no valid asset records");
  });

  it("lists the reasons for skipped records in a partial dataset", () => {
    const rejected = [
      { file: "assets.geojson" as const, index: 0, reason: 'GTA-0009: unknown status "Broken"' },
      { file: "assets.geojson" as const, index: 3, reason: "GTA-0004: duplicate assetId" },
    ];
    render(<DataNotice data={{ status: "ready", assets, zones: [], rejected }} onRetry={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("2 GeoJSON records were skipped");
    expect(screen.getByText('assets.geojson #1: GTA-0009: unknown status "Broken"')).toBeInTheDocument();
    expect(screen.getByText("assets.geojson #4: GTA-0004: duplicate assetId")).toBeInTheDocument();
  });
});

describe("MetricsGrid", () => {
  const titles = ["Total Assets", "Active Assets", "Under Maintenance", "Critical Assets"];
  const card = (title: string) => screen.getByRole("heading", { name: title }).closest("article")!;

  it("shows the calculated totals", () => {
    render(<MetricsGrid totals={{ total: 40, active: 13, maintenance: 14, critical: 13 }} loading={false} />);
    expect(screen.getByRole("heading", { level: 2, name: "Key metrics" })).toBeInTheDocument();
    ["40", "13", "14", "13"].forEach((value, i) => {
      expect(within(card(titles[i])).getByText(value, { selector: ".sr-only" })).toBeInTheDocument();
    });
    expect(screen.getAllByRole("meter")).toHaveLength(3);
  });

  it("counts the visible number up to the real value", async () => {
    render(<MetricsGrid totals={{ total: 40, active: 13, maintenance: 14, critical: 13 }} loading={false} />);
    const visible = card("Total Assets").querySelector("p > span[aria-hidden=true]")!;
    await waitFor(() => expect(visible).toHaveTextContent(/^40$/), { timeout: 3000 });
  });

  it("shows loading placeholders instead of numbers", () => {
    render(<MetricsGrid totals={null} loading />);
    expect(screen.getAllByText("Loading")).toHaveLength(4);
    expect(screen.getByRole("region", { name: "Key metrics" })).toHaveAttribute("aria-busy", "true");
  });

  it("never shows zero when the data is unavailable", () => {
    render(<MetricsGrid totals={null} loading={false} />);
    expect(screen.getAllByText("Not available")).toHaveLength(4);
    expect(screen.queryByText("0")).not.toBeInTheDocument();
    expect(screen.queryAllByRole("meter")).toHaveLength(0);
  });
});

describe("LayerControls", () => {
  it("names each switch and reports visibility changes", async () => {
    const onVisibilityChange = vi.fn();
    render(<LayerControls visibility={DEFAULT_LAYER_VISIBILITY} onVisibilityChange={onVisibilityChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Layers" }));

    const streetLights = await screen.findByRole("switch", { name: "Street Lights" });
    expect(streetLights).toBeChecked();
    expect(screen.getByRole("switch", { name: "Zone Boundaries" })).toBeChecked();

    await userEvent.click(streetLights);
    expect(onVisibilityChange).toHaveBeenCalledWith("street-light", false);
    await userEvent.click(screen.getByRole("switch", { name: "Zone Boundaries" }));
    expect(onVisibilityChange).toHaveBeenCalledWith("zone-boundaries", false);
  });
});
