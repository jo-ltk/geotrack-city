"use client";

import { useRef } from "react";
import { Activity, Boxes, TriangleAlert, Wrench } from "lucide-react";
import { STATUS_COLORS } from "@/lib/constants";
import type { AssetTotals } from "@/types/asset";
import { useScrollStack } from "@/hooks/use-scroll-stack";
import { MetricCard } from "./metric-card";

interface MetricsGridProps {
  // null while loading or after a failed load: there is nothing honest to count.
  totals: AssetTotals | null;
  loading: boolean;
}

export function MetricsGrid({ totals, loading }: MetricsGridProps) {
  const stackRef = useRef<HTMLElement>(null);
  useScrollStack(stackRef);
  const share = (color: string) => (totals ? { of: totals.total, color } : undefined);

  return (
    /* Phones: one column whose cards pin and stack as you scroll (see MetricCard). From sm: the joined grid. */
    <section
      ref={stackRef}
      aria-labelledby="metrics-heading"
      aria-busy={loading}
      className="flex flex-col gap-4 sm:grid sm:grid-cols-2 sm:gap-x-0 sm:gap-y-4 lg:grid-cols-4"
    >
      <h2 id="metrics-heading" className="sr-only">
        Key metrics
      </h2>
      <MetricCard
        index={0}
        featured
        loading={loading}
        label="Total Assets"
        value={totals?.total ?? null}
        description="All registered infrastructure"
        icon={Boxes}
        breakdown={
          totals
            ? [
                { label: "Active", value: totals.active, color: STATUS_COLORS.operational },
                { label: "Maintenance", value: totals.maintenance, color: STATUS_COLORS.maintenance },
                { label: "Critical", value: totals.critical, color: STATUS_COLORS.critical },
              ]
            : undefined
        }
      />
      <MetricCard
        index={1}
        loading={loading}
        label="Active Assets"
        value={totals?.active ?? null}
        description="Currently operational"
        icon={Activity}
        share={share(STATUS_COLORS.operational)}
      />
      <MetricCard
        index={2}
        loading={loading}
        label="Under Maintenance"
        value={totals?.maintenance ?? null}
        description="Scheduled or in progress"
        icon={Wrench}
        share={share(STATUS_COLORS.maintenance)}
      />
      <MetricCard
        index={3}
        loading={loading}
        label="Critical Assets"
        value={totals?.critical ?? null}
        description="Require immediate attention"
        icon={TriangleAlert}
        share={share(STATUS_COLORS.critical)}
      />
    </section>
  );
}
