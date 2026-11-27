import { Activity, Boxes, TriangleAlert, Wrench } from "lucide-react";
import { EMPTY_TOTALS, STATUS_COLORS } from "@/lib/constants";
import type { AssetTotals } from "@/types/asset";
import { MetricCard } from "./metric-card";

interface MetricsGridProps {
  totals?: AssetTotals;
  loading: boolean;
}

export function MetricsGrid({
  totals = EMPTY_TOTALS,
  loading,
}: MetricsGridProps) {
  return (
    <section
      aria-label="Key metrics"
      aria-busy={loading}
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      <MetricCard
        index={0}
        featured
        loading={loading}
        label="Total Assets"
        value={totals.total}
        description="All registered infrastructure"
        icon={Boxes}
        breakdown={[
          { label: "Active", value: totals.active, color: STATUS_COLORS.operational },
          { label: "Maintenance", value: totals.maintenance, color: STATUS_COLORS.maintenance },
          { label: "Critical", value: totals.critical, color: STATUS_COLORS.critical },
        ]}
      />
      <MetricCard
        index={1}
        loading={loading}
        label="Active Assets"
        value={totals.active}
        description="Currently operational"
        icon={Activity}
        share={{ of: totals.total, color: STATUS_COLORS.operational }}
      />
      <MetricCard
        index={2}
        loading={loading}
        label="Under Maintenance"
        value={totals.maintenance}
        description="Scheduled or in progress"
        icon={Wrench}
        share={{ of: totals.total, color: STATUS_COLORS.maintenance }}
      />
      <MetricCard
        index={3}
        loading={loading}
        label="Critical Assets"
        value={totals.critical}
        description="Require immediate attention"
        icon={TriangleAlert}
        share={{ of: totals.total, color: STATUS_COLORS.critical }}
      />
    </section>
  );
}
