import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-[1100] h-(--header-height) border-b border-white/[0.06] bg-background/85 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md md:bg-background/70 md:backdrop-blur-xl md:backdrop-saturate-150">
      <div className="page-container flex h-full items-center gap-2 [--gutter:0.75rem] min-[360px]:gap-3 min-[360px]:[--gutter:1rem] sm:gap-5 sm:[--gutter:1.5rem] lg:[--gutter:2.5rem]">
        <Link
          href="/"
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
          <span aria-hidden="true" className="hidden h-8 w-px bg-white/15 min-[360px]:block" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-[0.9375rem] font-semibold tracking-tight sm:text-base">
              GeoTrack
            </span>
            <span className="hidden font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase min-[420px]:block">
              Asset Intelligence
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-4 hidden md:block">
          <Link
            href="/"
            aria-current="page"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-foreground no-underline transition-colors hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Dashboard
            <ArrowDownRight
              className="size-3.5 text-accent"
              aria-hidden="true"
            />
          </Link>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <p className="flex h-10 items-center gap-2 rounded-xl border border-white/15 px-2.5 text-xs text-muted-foreground min-[360px]:px-3 sm:text-sm">
            <span
              className="size-2 rounded-full bg-accent shadow-[0_0_10px] shadow-accent/70"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Data:</span>
            <span className="text-foreground max-[399px]:sr-only">GeoJSON</span>
          </p>
          <Avatar>
            <AvatarFallback>
              <User aria-hidden="true" />
              <span className="sr-only">User account</span>
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
