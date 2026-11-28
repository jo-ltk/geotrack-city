"use client";

import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { Meter, MeterValue } from "@ui-sdk/react/meter";
import { pillSurface } from "@/components/ui/pill";
import { useCountUp } from "@/hooks/use-count-up";

interface MetricCardProps {
  label: string;
  value: number;
  description: string;
  icon: LucideIcon;
  index: number;
  loading: boolean;
  featured?: boolean;
  share?: { of: number; color: string };
  breakdown?: { label: string; value: number; color: string }[];
}

/*
  Cards join like the header's pills: each tucks 1rem under the next card, which draws on top in
  DOM order, and pads its start to clear the overlap. Two per row from sm, four from lg.
*/
const JOINED = "sm:-ms-4 sm:ps-9 xl:ps-10";
const JOIN: Record<number, string> = {
  1: JOINED,
  2: "lg:-ms-4 lg:ps-9 xl:ps-10",
  3: JOINED,
};

const RING_R = 42;
const RING_C = 2 * Math.PI * RING_R;

/* Decorative ring; the Meter around it carries the value for assistive tech. */
function Ring({ fraction, color }: { fraction: number; color: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
      <circle cx="50" cy="50" r={RING_R} fill="none" strokeWidth="9" className="stroke-white/10" />
      <circle
        cx="50"
        cy="50"
        r={RING_R}
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
        stroke={color}
        strokeDasharray={RING_C}
        strokeDashoffset={RING_C * (1 - Math.min(Math.max(fraction, 0), 1))}
        className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-out"
        style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
      />
    </svg>
  );
}

/* How the total splits across statuses: a segmented ring, same size as the other cards' rings. */
function Breakdown({
  parts,
  loading,
}: {
  parts: NonNullable<MetricCardProps["breakdown"]>;
  loading: boolean;
}) {
  const sum = parts.reduce((n, p) => n + p.value, 0);
  const gap = sum > 0 ? 10 : 0; // px of track left between segments
  let start = 0;

  return (
    <div
      role="img"
      aria-label={parts
        .map((p) => `${p.label} ${p.value} (${sum > 0 ? Math.round((p.value / sum) * 100) : 0}%)`)
        .join(", ")}
      className="relative size-16 shrink-0 sm:size-20"
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={RING_R} fill="none" strokeWidth="9" className="stroke-ink/10" />
        {!loading &&
          sum > 0 &&
          parts.map((p) => {
            const len = (p.value / sum) * RING_C;
            const offset = start;
            start += len;
            return (
              <circle
                key={p.label}
                cx="50"
                cy="50"
                r={RING_R}
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                stroke={p.color}
                strokeDasharray={`${Math.max(len - gap, 0)} ${RING_C}`}
                strokeDashoffset={-(offset + gap / 2)}
                className="motion-safe:transition-[stroke-dasharray,stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-out"
              >
                <title>{`${p.label}: ${p.value}`}</title>
              </circle>
            );
          })}
      </svg>
    </div>
  );
}

export function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  index,
  loading,
  featured = false,
  share,
  breakdown,
}: MetricCardProps) {
  const shown = useCountUp(value);

  const number = loading ? (
    <p className="flex h-14 items-center">
      <span
        className={`skeleton block h-11 w-20 ${featured ? "opacity-60 mix-blend-multiply" : ""}`}
      />
      <span className="sr-only">Loading</span>
    </p>
  ) : (
    <p className="font-display text-4xl leading-none font-semibold tracking-tight tabular-nums sm:text-6xl">
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </p>
  );

  return (
    <article
      style={
        { animationDelay: `${240 + index * 70}ms`, "--stack-i": index } as CSSProperties
      }
      /*
        Below sm the cards pin under the header, each 0.75rem lower than the last so the edges of
        the covered cards peek out; useScrollStack shrinks them from the top edge.
      */
      className={`animate-rise flex min-w-0 origin-top flex-col justify-between gap-3 rounded-[1.5rem] p-4 max-sm:sticky max-sm:top-[calc(var(--header-height)+0.75rem+var(--stack-i)*0.75rem)] max-sm:shadow-[0_-10px_24px_-14px_rgb(0_0_0/0.9)] sm:gap-5 sm:rounded-[1.75rem] sm:p-5 xl:p-6 ${JOIN[index] ?? ""} ${
        featured ? "bg-mint text-ink" : pillSurface
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3
            className={`font-display text-[0.9375rem] leading-snug font-semibold sm:text-base ${
              featured ? "text-ink" : "text-foreground"
            }`}
          >
            {label}
          </h3>
          <p className={`text-xs sm:text-[0.8125rem] ${featured ? "text-ink/70" : "text-muted-foreground"}`}>
            {description}
          </p>
        </div>
        <span
          className={`hidden size-9 shrink-0 items-center min-[480px]:flex justify-center rounded-xl ${
            featured ? "bg-ink/10 text-ink" : "bg-white/[0.06] text-accent"
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>

      {share ? (
        <Meter
          value={loading ? 0 : value}
          max={Math.max(share.of, 1)}
          format={{ style: "percent", maximumFractionDigits: 0 }}
          getValueLabel={(_, details) => `${details.formatted} of all assets`}
          style={{ "--meter-color": share.color } as CSSProperties}
          aria-label={`${label}: ${description}`}
          className="!min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center !gap-3"
        >
          <div className="min-w-0">{number}</div>
          <div className="relative size-16 shrink-0 sm:size-20">
            <Ring fraction={loading ? 0 : value / Math.max(share.of, 1)} color={share.color} />
            <MeterValue className="absolute inset-0 grid place-items-center !text-[0.8125rem] font-semibold" />
          </div>
        </Meter>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">{number}</div>
          {breakdown && <Breakdown parts={breakdown} loading={loading} />}
          {breakdown && (
              <ul
                aria-hidden="true"
                className="col-span-full flex flex-wrap gap-x-2.5 gap-y-0.5 text-[0.6875rem] leading-tight text-ink/70"
              >
                {breakdown.map((p) => {
                  const sum = breakdown.reduce((n, b) => n + b.value, 0);
                  const pct = sum > 0 ? Math.round((p.value / sum) * 100) : 0;
                  return (
                    <li key={p.label} className="flex items-center gap-1 whitespace-nowrap">
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                      {p.label}
                      <span className="font-semibold tabular-nums text-ink">
                        {loading ? "–" : `${pct}%`}
                      </span>
                    </li>
                  );
                })}
              </ul>
          )}
        </div>
      )}
    </article>
  );
}
