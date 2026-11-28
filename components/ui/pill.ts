/*
  Shared pill styles. Joined pills overlap: each slides under the next, which draws on top in DOM
  order. The opaque fill hides the overlap, so a pill must never get a see-through background.
*/

export const pillSurface = "border border-white/15 bg-pill";

export const pill = `relative inline-flex h-11 shrink-0 items-center gap-2 rounded-xl ${pillSurface} text-sm font-medium text-foreground no-underline transition-colors hover:border-white/35 hover:bg-pill-hover focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`;

// Every pill after the first tucks 0.75rem under its left neighbour.
export const joined = "-ms-3 ps-6 pe-5 first:ms-0 first:ps-5";

// Mint action that closes a joined row (the Clear button after the search field).
export const pillCta =
  "relative -ms-3 inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-mint px-4 text-sm font-medium text-ink transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export const liveDot =
  "size-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px] shadow-accent/70";
