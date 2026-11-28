"use client";

import { memo, useEffect, useRef, type CSSProperties } from "react";
import { CONTOUR_PATHS } from "./contour-paths";

// Decorative overlay for the hero terrain: the artwork's contour paths drawn as moving dashes.
// Only some paths move (see .contour-line in globals.css), and none while the hero is off screen.
// memo: it takes no props, so dashboard updates (each search keystroke) skip its 71 large paths.
export const ContourLines = memo(function ContourLines() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="contour-lines pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
    >
      <svg viewBox="0 0 2560 1287" preserveAspectRatio="xMidYMax slice" className="size-full" fill="none">
        <g transform="translate(0 -851)">
          <g transform="translate(2560 2219.487) rotate(180)">
            {CONTOUR_PATHS.map(([d, transform], i) => (
              <path
                key={d}
                d={d}
                transform={transform}
                pathLength={1}
                className="contour-line"
                style={{ "--i": i } as CSSProperties}
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
});
