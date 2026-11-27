import { CONTOUR_PATHS } from "./contour-paths";

/**
 * Animated overlay for the hero terrain: the same contour paths as the static
 * artwork, drawn as dashes that march along each line. Purely decorative.
 */
export function ContourLines() {
  return (
    <div
      aria-hidden="true"
      className="contour-lines pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
    >
      <svg
        viewBox="0 0 2560 1287"
        preserveAspectRatio="xMidYMax slice"
        className="size-full"
        fill="none"
      >
        <g transform="translate(0 -851)">
          <g transform="translate(2560 2219.487) rotate(180)">
            {CONTOUR_PATHS.map(([d, transform], i) => (
              <path
                key={i}
                d={d}
                transform={transform}
                pathLength={1}
                className="contour-line"
                style={{ "--i": i } as React.CSSProperties}
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
