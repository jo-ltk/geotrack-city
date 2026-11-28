import { liveDot, pillSurface } from "@/components/ui/pill";

interface DashboardHeadingProps {
  assetCount: number | null;
  zoneCount: number | null;
}

/*
  Facts read as the header's joined pill row from md up; narrower, they wrap, so they sit apart
  there (a joined row that wraps leaves a pill tucked under nothing).
*/
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <li
      className={`relative flex h-10 items-center gap-2 rounded-xl ${pillSurface} px-4 text-sm md:-ms-3 md:ps-6 md:pe-7 md:first:ms-0 md:first:ps-5 md:last:pe-4`}
    >
      <span className={liveDot} aria-hidden="true" />
      <span className="font-medium text-foreground">{label}</span>
      <span className="text-muted-foreground">{value}</span>
    </li>
  );
}

export function DashboardHeading({
  assetCount,
  zoneCount,
}: DashboardHeadingProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <p className="eyebrow animate-rise">Overview · GeoTrack</p>
        <h1
          id="dashboard-title"
          className="animate-rise font-display text-[2.5rem] leading-[1.02] font-semibold tracking-[-0.02em] [animation-delay:60ms] sm:text-6xl lg:text-7xl"
        >
          <span className="text-muted-foreground">City Asset</span>{" "}
          <span className="text-foreground">Intelligence</span>
        </h1>
        <p className="animate-rise max-w-xl text-base text-white/80 [animation-delay:120ms] sm:text-lg">
          Monitor and manage geographically distributed city infrastructure.
        </p>
      </div>
      <ul
        aria-label="Dataset"
        className="animate-rise flex flex-wrap gap-2 [animation-delay:180ms] md:gap-0"
      >
        <Fact label="Data source" value="GeoJSON (local)" />
        <Fact label="Last updated" value="Not available" />
        <Fact label="Zones" value={zoneCount === null ? "—" : String(zoneCount)} />
        <Fact
          label="Assets"
          value={assetCount === null ? "—" : String(assetCount)}
        />
      </ul>
    </div>
  );
}
