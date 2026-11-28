import { CircleAlert, RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
import type { GeoDataState } from "@/hooks/use-geo-data";

interface DataNoticeProps {
  data: GeoDataState;
  onRetry: () => void;
}

const box = "glass flex items-start gap-3 rounded-2xl px-4 py-3 text-sm";

// Says when the metrics below are missing, empty or based on a partial dataset.
export function DataNotice({ data, onRetry }: DataNoticeProps) {
  if (data.status === "loading") return null;

  if (data.status === "error") {
    return (
      <div role="alert" className={`${box} flex-wrap border-critical/50`}>
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-critical-soft" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-medium">Unable to load the GIS dataset.</p>
          <p className="text-muted-foreground">
            {data.message} Metrics, map and asset list are unavailable until it loads.
          </p>
        </div>
        <Button type="button" data-size="sm" onClick={onRetry} className="shrink-0">
          <RotateCw aria-hidden="true" />
          Retry
        </Button>
      </div>
    );
  }

  if (data.assets.length === 0) {
    return (
      <p role="status" className={box}>
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-maintenance" aria-hidden="true" />
        The dataset loaded but contains no valid asset records.
      </p>
    );
  }

  if (data.rejected.length === 0) return null;

  const count = data.rejected.length;
  return (
    <div role="status" className={`${box} border-maintenance/50`}>
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-maintenance" aria-hidden="true" />
      <details className="min-w-0 flex-1">
        <summary className="cursor-pointer font-medium">
          {count} GeoJSON {count === 1 ? "record was" : "records were"} skipped because{" "}
          {count === 1 ? "it" : "they"} failed validation. Figures below use the valid records only.
        </summary>
        <ul className="mt-2 space-y-0.5 font-mono text-xs text-muted-foreground">
          {data.rejected.map((record) => (
            <li key={`${record.file}-${record.index}`}>
              {record.file} #{record.index + 1}: {record.reason}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
