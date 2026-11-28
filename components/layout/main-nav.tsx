"use client";

import type { CSSProperties } from "react";
import { ArrowDownRight, Menu as MenuIcon } from "lucide-react";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu";
import { joined, pill } from "@/components/ui/pill";

// The dashboard is a single page, so navigation jumps between its sections.
const NAV_ITEMS = [
  { label: "Overview", href: "#overview" },
  { label: "Map", href: "#map" },
  { label: "Assets", href: "#assets" },
];

export function DesktopNav() {
  return (
    <nav aria-label="Main" className="hidden items-center md:flex">
      {NAV_ITEMS.map((item) => (
        <a key={item.href} href={item.href} className={`${pill} ${joined}`}>
          {item.label}
          <ArrowDownRight className="hidden size-3.5 text-accent xl:block" aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}

export function MobileNav() {
  return (
    <Menu>
      <MenuTrigger aria-label="Open navigation" className="size-11 rounded-xl px-0 md:hidden">
        <MenuIcon aria-hidden="true" />
      </MenuTrigger>
      {/* See .nav-stack in globals.css for the stacked-pill layout. */}
      <MenuContent align="end" sideOffset={8} className="nav-stack">
        {NAV_ITEMS.map((item, i) => (
          <MenuItem
            key={item.href}
            style={{ "--i": i } as CSSProperties}
            render={<a href={item.href} />}
          >
            {item.label}
            <ArrowDownRight className="size-3.5 text-accent" aria-hidden="true" />
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
