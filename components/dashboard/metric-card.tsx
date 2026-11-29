"use client";

import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Meter, MeterValue } from "@ui-sdk/react/meter";
import { pillSurface } from "@/components/ui/pill";
import { useCountUp } from "@/hooks/use-count-up";

interface BreakdownPart {
  label: string;
  value: number;
  color: string;
}

interface MetricCardProps {
  label: string;
  value: number | null;
  description: string;
  icon: LucideIcon;
  index: number;
  loading: boolean;
  featured?: boolean;
  share?: { of: number; color: string };
  breakdown?: BreakdownPart[];
}

// Cards join like the header's pills: each tucks 1rem under the next. Two per row, four from lg.
const JOINED = "sm:-ms-4 sm:ps-9 xl:ps-10";
const JOIN: Record<number, string> = {
  1: JOINED,
  2: "lg:-ms-4 lg:ps-9 xl:ps-10",
  3: JOINED,
};

const RING_R = 42;
const RING_C = 2 * Math.PI * RING_R;
const ringBox = "relative size-16 shrink-0 sm:size-20";

function RingTrack({ className = "stroke-white/10" }: { className?: string }) {
  return <circle cx="50" cy="50" r={RING_R} fill="none" strokeWidth="9" className={className} />;
}

// Decorative; the Meter around it carries the value for assistive tech.
function Ring({ fraction, color }: { fraction: number; color: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
      <RingTrack />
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

function withPercentages(parts: BreakdownPart[]) {
  const sum = parts.reduce((n, p) => n + p.value, 0);
  let start = 0;
  return parts.map((part) => {
    const length = sum > 0 ? (part.value / sum) * RING_C : 0;
    const offset = start;
    start += length;
    return { ...part, percent: sum > 0 ? Math.round((part.value / sum) * 100) : 0, length, offset };
  });
}

function Breakdown({ parts }: { parts: BreakdownPart[] }) {
  const segments = withPercentages(parts);
  const gap = 10;
  return (
    <>
      <div
        role="img"
        aria-label={segments.map((s) => `${s.label} ${s.value} (${s.percent}%)`).join(", ")}
        className={ringBox}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
          <RingTrack className="stroke-ink/10" />
          {segments
            .filter((s) => s.value > 0)
            .map((s) => (
              <circle
                key={s.label}
                cx="50"
                cy="50"
                r={RING_R}
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                stroke={s.color}
                strokeDasharray={`${Math.max(s.length - gap, 0)} ${RING_C}`}
                strokeDashoffset={-(s.offset + gap / 2)}
              />
            ))}
        </svg>
      </div>
      <ul
        aria-hidden="true"
        className="col-span-full flex flex-wrap gap-x-2.5 gap-y-0.5 text-[0.6875rem] leading-tight text-ink/80"
      >
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-1 whitespace-nowrap">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
            <span className="font-semibold tabular-nums text-ink">{s.percent}%</span>
          </li>
        ))}
      </ul>
    </>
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
  const countRef = useCountUp<HTMLSpanElement>(value ?? 0);
  const numberClass =
    "font-display text-4xl leading-none font-semibold tracking-tight tabular-nums sm:text-6xl";

  let number: ReactNode;
  if (loading) {
    number = (
      <p className="flex h-10 items-center sm:h-14">
        <span
          className={`skeleton block h-9 w-16 sm:h-11 sm:w-20 ${featured ? "opacity-60 mix-blend-multiply" : ""}`}
        />
        <span className="sr-only">Loading</span>
      </p>
    );
  } else if (value === null) {
    number = (
      <p className={numberClass}>
        <span aria-hidden="true">—</span>
        <span className="sr-only">Not available</span>
      </p>
    );
  } else {
    number = (
      <p className={numberClass}>
        <span aria-hidden="true" ref={countRef} />
        <span className="sr-only">{value}</span>
      </p>
    );
  }

  return (
    <article
      style={{ animationDelay: `${240 + index * 70}ms`, "--stack-i": index } as CSSProperties}
      /* Below sm each card pins under the header, 0.75rem lower than the last, so covered cards peek out. */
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
          <p
            className={`text-xs leading-snug sm:text-[0.8125rem] ${featured ? "text-ink/75" : "text-muted-foreground"}`}
          >
            {description}
          </p>
        </div>
        <span
          className={`hidden size-9 shrink-0 items-center justify-center rounded-xl min-[480px]:flex ${
            featured ? "bg-ink/10 text-ink" : "bg-white/[0.06] text-accent"
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>

      {share && value !== null && !loading ? (
        <Meter
          value={value}
          max={Math.max(share.of, 1)}
          format={{ style: "percent", maximumFractionDigits: 0 }}
          getValueLabel={(_, details) => `${details.formatted} of all assets`}
          style={{ "--meter-color": share.color } as CSSProperties}
          aria-label={`${label}: ${description}`}
          className="!min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center !gap-3"
        >
          <div className="min-w-0">{number}</div>
          <div className={ringBox}>
            <Ring fraction={value / Math.max(share.of, 1)} color={share.color} />
            <MeterValue className="absolute inset-0 grid place-items-center !text-[0.6875rem] font-semibold sm:!text-[0.8125rem]" />
          </div>
        </Meter>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">{number}</div>
          {breakdown && !loading ? (
            <Breakdown parts={breakdown} />
          ) : (
            <svg viewBox="0 0 100 100" aria-hidden="true" className={ringBox}>
              <RingTrack className={featured ? "stroke-ink/10" : "stroke-white/10"} />
            </svg>
          )}
        </div>
      )}
    </article>
  );
}
