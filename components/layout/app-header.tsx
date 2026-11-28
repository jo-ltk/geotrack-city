import Image from "next/image";
import type { GeoDataState } from "@/hooks/use-geo-data";
import { CriticalRadar } from "./critical-radar";
import { DesktopNav, MobileNav } from "./main-nav";

interface AppHeaderProps {
  data: GeoDataState;
  onSelectAsset: (id: string) => void;
}

export function AppHeader({ data, onSelectAsset }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-[1100] h-(--header-height) border-b border-white/[0.06] bg-background/85 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md md:bg-background/70 md:backdrop-blur-xl md:backdrop-saturate-150">
      <div className="page-container flex h-full items-center gap-2 max-[359px]:[--gutter:0.75rem] min-[360px]:gap-3 sm:gap-4">
        <Brand />
        <div className="ml-auto flex min-w-0 items-center">
          <DesktopNav />
          <CriticalRadar data={data} onSelectAsset={onSelectAsset} />
        </div>
        <MobileNav />
      </div>
    </header>
  );
}

function Brand() {
  return (
    <a
      href="#overview"
      className="flex min-w-0 shrink items-center gap-2 rounded-lg no-underline min-[360px]:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:gap-4"
    >
      <Image
        src="/assets/brand/rotten-grapes-logo.png"
        alt="Rotten Grapes"
        width={238}
        height={79}
        priority
        className="h-8 w-auto shrink-0 min-[360px]:h-9 sm:h-10"
      />
      <span aria-hidden="true" className="hidden h-8 w-px bg-white/15 sm:block md:hidden lg:block" />
      <span className="hidden min-w-0 leading-tight sm:block md:hidden lg:block">
        <span className="block truncate font-display text-base font-semibold tracking-tight">
          GeoTrack
        </span>
        <span className="block font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase">
          Asset Intelligence
        </span>
      </span>
    </a>
  );
}
