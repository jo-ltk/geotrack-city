"use client";

import { useEffect, useRef, useState } from "react";

const DURATION = 1100;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

export function useCountUp(target: number) {
  const [value, setValue] = useState(target);
  const from = useRef(0);

  useEffect(() => {
    const start = from.current;
    from.current = target;
    if (
      start === target ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setValue(target);
      return;
    }
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - began) / DURATION, 1);
      setValue(Math.round(start + (target - start) * easeOutExpo(t)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}
