interface DashboardHeadingProps {
  assetCount: number | null;
  zoneCount: number | null;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-sm backdrop-blur-sm">
      <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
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
        className="animate-rise flex flex-wrap gap-2 [animation-delay:180ms]"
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
