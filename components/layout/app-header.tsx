"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import {
  ArrowDownRight,
  ChevronDown,
  Keyboard,
  LogOut,
  Menu as MenuIcon,
  Moon,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { joined, pill } from "@/components/ui/pill";
import { useGeoData } from "@/hooks/use-geo-data";
import { CriticalRadar } from "./critical-radar";

/* Placeholder navigation and data sources until the real routes and connectors exist. */
const NAV_ITEMS = [
  { label: "Dashboard", href: "/", current: true },
  { label: "Map", href: "#map" },
  { label: "Assets", href: "#map" },
  { label: "Reports", href: "#", soon: true },
] as const;

const DATA_SOURCES = [
  { value: "geojson", label: "GeoJSON", detail: "Local file" },
  { value: "shapefile", label: "Shapefile", detail: "Upload" },
  { value: "postgis", label: "PostGIS", detail: "Database" },
  { value: "wms", label: "WMS", detail: "Map service" },
] as const;

type DataSource = (typeof DATA_SOURCES)[number]["value"];

export function AppHeader() {
  return (
    <header className="sticky top-0 z-[1100] h-(--header-height) border-b border-white/[0.06] bg-background/85 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md md:bg-background/70 md:backdrop-blur-xl md:backdrop-saturate-150">
      <div className="page-container flex h-full items-center gap-2 max-[359px]:[--gutter:0.75rem] min-[360px]:gap-3 sm:gap-4">
        <Brand />

        <div className="ml-auto flex min-w-0 items-center">
          <nav aria-label="Main" className="hidden items-center md:flex">
            {NAV_ITEMS.map((item) =>
              "soon" in item ? (
                <span
                  key={item.label}
                  aria-disabled="true"
                  className={`${pill} ${joined} cursor-not-allowed text-muted-foreground hover:border-white/15 hover:bg-[#171717]`}
                >
                  {item.label}
                  <span className="hidden rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.625rem] tracking-wider uppercase xl:inline">
                    Soon
                  </span>
                </span>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={"current" in item ? "page" : undefined}
                  className={`${pill} ${joined} aria-[current=page]:bg-[#202020]`}
                >
                  {item.label}
                  <ArrowDownRight
                    className="hidden size-3.5 text-accent xl:block"
                    aria-hidden="true"
                  />
                </Link>
              ),
            )}
          </nav>
          <DataSourceControls />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <MobileNav />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

function Brand() {
  return (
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
      <span
        aria-hidden="true"
        className="hidden h-8 w-px bg-white/15 sm:block md:hidden lg:block"
      />
      <span className="hidden min-w-0 leading-tight sm:block md:hidden lg:block">
        <span className="block truncate font-display text-base font-semibold tracking-tight">
          GeoTrack
        </span>
        <span className="block font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase">
          Asset Intelligence
        </span>
      </span>
    </Link>
  );
}

/* The data-source status pill and the critical radar, joined to the end of the nav row. */
function DataSourceControls() {
  const [source, setSource] = useState<DataSource>("geojson");
  const active = DATA_SOURCES.find((s) => s.value === source)!;
  const data = useGeoData();

  return (
    <>
      <Menu>
        <MenuTrigger
          aria-label={`Data source: ${active.label}`}
          className={`${pill} ps-3 pe-7 text-muted-foreground sm:ps-4 md:-ms-3 md:ps-6`}
        >
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-accent/60 motion-reduce:hidden" />
            <span className="relative size-2 rounded-full bg-accent shadow-[0_0_10px] shadow-accent/70" />
          </span>
          <span className="hidden xl:inline">Data:</span>
          <span className="text-foreground max-[439px]:sr-only md:max-lg:sr-only">
            {active.label}
          </span>
          <ChevronDown
            className="hidden size-3.5 text-muted-foreground sm:block"
            aria-hidden="true"
          />
        </MenuTrigger>
        <MenuContent align="end" sideOffset={8} className="min-w-60">
          <MenuRadioGroup
            value={source}
            onValueChange={(value) => setSource(value as DataSource)}
          >
            <MenuGroupLabel className="px-3 pt-2 pb-1 font-mono text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase">
              Data source
            </MenuGroupLabel>
            {DATA_SOURCES.map((s) => (
              <MenuRadioItem key={s.value} value={s.value}>
                <span className="flex flex-col">
                  <span>{s.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.detail}
                  </span>
                </span>
                <MenuItemIndicator className="text-accent" />
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
          <MenuSeparator className="my-1 h-px bg-white/10" />
          <p className="px-3 py-2 text-xs text-muted-foreground">
            {data.status === "ready"
              ? `${data.assets.length} assets · ${data.zones.length} zones loaded`
              : data.status === "loading"
                ? "Reading dataset…"
                : "Dataset unavailable"}
          </p>
        </MenuContent>
      </Menu>

      <CriticalRadar />
    </>
  );
}

/* Theme switch in the reference's sun/moon style. The app is dark-only for now, so this is a stub. */
function ThemeToggle() {
  const [theme, setTheme] = useState("dark");

  return (
    <SegmentedControl
      aria-label="Theme"
      value={theme}
      onValueChange={(next) => setTheme(next as string)}
      className="relative isolate hidden h-11 items-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.04] p-1 xl:inline-flex"
    >
      <SegmentedControlIndicator className="absolute -z-10 top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-lg border border-white/10 bg-[#0d0d0d] transition-[left,width] duration-200 data-[activation-direction=none]:transition-none" />
      <SegmentedControlItem
        value="light"
        aria-label="Light theme"
        className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent data-checked:text-accent"
      >
        <Sun className="size-4" aria-hidden="true" />
      </SegmentedControlItem>
      <SegmentedControlItem
        value="dark"
        aria-label="Dark theme"
        className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent data-checked:text-accent"
      >
        <Moon className="size-4" aria-hidden="true" />
      </SegmentedControlItem>
    </SegmentedControl>
  );
}

/* Phones only: below md the joined nav row collapses into this menu. */
function MobileNav() {
  return (
    <Menu>
      <MenuTrigger
        aria-label="Open navigation"
        className="size-11 rounded-xl px-0 md:hidden"
      >
        <MenuIcon aria-hidden="true" />
      </MenuTrigger>
      {/* Pills stack under each other and unfold on open; see .nav-stack in globals.css. */}
      <MenuContent align="end" sideOffset={8} className="nav-stack">
        {NAV_ITEMS.map((item, i) =>
          "soon" in item ? (
            <MenuItem
              key={item.label}
              disabled
              style={{ "--i": i } as CSSProperties}
            >
              {item.label}
              <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.625rem] tracking-wider uppercase">
                Soon
              </span>
            </MenuItem>
          ) : (
            <MenuItem
              key={item.label}
              style={{ "--i": i } as CSSProperties}
              render={<a href={item.href} />}
              aria-current={"current" in item ? "page" : undefined}
            >
              {item.label}
              <ArrowDownRight
                className="size-3.5 text-accent"
                aria-hidden="true"
              />
            </MenuItem>
          ),
        )}
      </MenuContent>
    </Menu>
  );
}

/* Dummy account menu; the actions are placeholders until auth exists. */
function UserMenu() {
  return (
    <Menu>
      <MenuTrigger
        aria-label="User account"
        className="size-11 rounded-full border-0 p-0 [&>svg]:size-auto"
      >
        <Avatar className="size-11">
          <AvatarFallback>
            <User aria-hidden="true" />
          </AvatarFallback>
        </Avatar>
      </MenuTrigger>
      <MenuContent align="end" sideOffset={8} className="min-w-56">
        <MenuGroup>
          <MenuGroupLabel className="flex flex-col px-3 pt-2 pb-2">
            <span className="text-sm font-semibold text-foreground">
              Demo Operator
            </span>
            <span className="text-xs text-muted-foreground">
              City Infrastructure
            </span>
          </MenuGroupLabel>
        </MenuGroup>
        <MenuSeparator className="my-1 h-px bg-white/10" />
        <MenuItem value="profile">
          <span className="flex items-center gap-2.5">
            <MenuItemIcon>
              <User className="size-4" />
            </MenuItemIcon>
            Profile
          </span>
        </MenuItem>
        <MenuItem value="settings">
          <span className="flex items-center gap-2.5">
            <MenuItemIcon>
              <Settings className="size-4" />
            </MenuItemIcon>
            Settings
          </span>
        </MenuItem>
        <MenuItem value="shortcuts">
          <span className="flex items-center gap-2.5">
            <MenuItemIcon>
              <Keyboard className="size-4" />
            </MenuItemIcon>
            Keyboard shortcuts
          </span>
        </MenuItem>
        <MenuSeparator className="my-1 h-px bg-white/10" />
        <MenuItem value="sign-out">
          <span className="flex items-center gap-2.5">
            <MenuItemIcon>
              <LogOut className="size-4" />
            </MenuItemIcon>
            Sign out
          </span>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
