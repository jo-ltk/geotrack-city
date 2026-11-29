import { liveDot, pillSurface } from "@/components/ui/pill";

interface DashboardHeadingProps {
  assetCount: number | null;
  zoneCount: number | null;
}

/*
  Joined like the header's pills at every width. Every pill tucks 0.75rem under its neighbour and
  the list pads that back, so a pill that wraps to a new row still lines up with the left edge.
*/
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <li
      className={`relative flex h-10 items-center gap-2 rounded-xl ${pillSurface} -ms-3 ps-5 pe-7 text-sm last:pe-4 md:ps-6`}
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
          className="font-display text-[2.5rem] leading-[1.02] font-semibold tracking-[-0.02em] sm:text-6xl lg:text-7xl"
        >
          <span className="lag-word animate-rise text-muted-foreground">City Asset</span>{" "}
          <span className="lag-word animate-rise text-foreground">Intelligence</span>
        </h1>
        <p className="animate-rise max-w-xl text-base text-white/80 [animation-delay:120ms] sm:text-lg">
          Monitor and manage geographically distributed city infrastructure.
        </p>
      </div>
      <ul
        aria-label="Dataset"
        className="animate-rise flex flex-wrap gap-y-2 ps-3 [animation-delay:180ms]"
      >
        <Fact label="Data source" value="GeoJSON (local)" />
        <Fact label="Zones" value={zoneCount === null ? "—" : String(zoneCount)} />
        <Fact
          label="Assets"
          value={assetCount === null ? "—" : String(assetCount)}
        />
      </ul>
    </div>
  );
}
