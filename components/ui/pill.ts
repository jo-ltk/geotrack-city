/*
  The header's pill language, shared so other surfaces can join the same row of pills.
  Pills overlap: each keeps its rounded edge and slides under the next, which is drawn on top in
  DOM order. The opaque fill hides the overlap, so never give a pill a see-through background.
*/

/* The look alone, for things that only show information (fact chips, cards). */
export const pillSurface = "border border-white/15 bg-[#171717]";

export const pill = `relative inline-flex h-11 shrink-0 items-center gap-2 rounded-xl ${pillSurface} text-sm font-medium text-foreground no-underline transition-colors hover:border-white/35 hover:bg-[#1d1d1d] focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`;

/* Horizontal joining: every pill after the first tucks 0.75rem under its left neighbour. */
export const joined = "-ms-3 ps-6 pe-5 first:ms-0 first:ps-5";

/* The mint call to action that closes a joined row, like Sync in the header. */
export const pillCta =
  "relative -ms-3 inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-mint px-4 text-sm font-medium text-ink transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/* The header's live-status dot. */
export const liveDot =
  "size-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px] shadow-accent/70";
