"use client";

import { useEffect, useRef } from "react";

const DURATION = 1100;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/*
  Counts the attached element's text up to `target`. It writes textContent directly each frame
  instead of setting state, so the cards don't re-render 60 times a second (that cost ~2 s of main
  thread on a throttled phone). Render the element empty; the hook owns its text.
*/
export function useCountUp<T extends HTMLElement>(target: number) {
  const ref = useRef<T>(null);
  const from = useRef(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const start = from.current;
    from.current = target;
    if (start === target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.textContent = String(target);
      return;
    }
    let frame = 0;
    // Timed from the first frame's own timestamp: a rAF timestamp can predate performance.now()
    // taken here, which made the first frame show a negative number.
    let began: number | null = null;
    const tick = (now: number) => {
      began ??= now;
      const t = Math.min(Math.max((now - began) / DURATION, 0), 1);
      element.textContent = String(Math.round(start + (target - start) * easeOutExpo(t)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return ref;
}
