"use client";

import { useEffect, type RefObject } from "react";

interface ScrollStackOptions {
  /** Media query the effect runs under; outside it the cards are left untouched. */
  query?: string;
  /** How much a card shrinks for each card pinned over it. */
  scaleStep?: number;
  /** How much a card darkens for each card pinned over it. */
  dimStep?: number;
}

/*
  Scroll stack: the container's children are position: sticky with staggered tops (set in CSS).
  As each card slides up over the one before, the covered cards shrink back and dim, so the pile
  reads as a deck. Only scale and filter are written, so sticky layout is never disturbed.
*/
export function useScrollStack(
  ref: RefObject<HTMLElement | null>,
  {
    query = "(max-width: 639.98px) and (prefers-reduced-motion: no-preference)",
    scaleStep = 0.06,
    dimStep = 0.18,
  }: ScrollStackOptions = {},
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const media = window.matchMedia(query);
    let frame = 0;
    let pinTops: number[] = [];

    const cards = () => Array.from(root.children) as HTMLElement[];

    const measure = () => {
      pinTops = cards().map((el) => parseFloat(getComputedStyle(el).top) || 0);
    };

    const reset = () => {
      for (const el of cards()) {
        el.style.scale = "";
        el.style.filter = "";
      }
    };

    const update = () => {
      frame = 0;
      const els = cards();
      const rects = els.map((el) => el.getBoundingClientRect());

      // How far each card has slid onto its pin: 0 while a full card height away, 1 once pinned.
      const cover = rects.map((rect, i) =>
        Math.min(Math.max(1 - (rect.top - pinTops[i]) / rect.height, 0), 1),
      );

      let depth = 0;
      for (let i = els.length - 1; i >= 0; i--) {
        els[i].style.scale = depth > 0 ? String(1 - scaleStep * depth) : "";
        els[i].style.filter = depth > 0 ? `brightness(${1 - dimStep * depth})` : "";
        depth += cover[i];
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const start = () => {
      measure();
      update();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", onResize);
    };

    const stop = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
      frame = 0;
      reset();
    };

    function onResize() {
      measure();
      schedule();
    }

    const onMediaChange = () => (media.matches ? start() : stop());

    if (media.matches) start();
    media.addEventListener("change", onMediaChange);

    return () => {
      media.removeEventListener("change", onMediaChange);
      stop();
    };
  }, [ref, query, scaleStep, dimStep]);
}
