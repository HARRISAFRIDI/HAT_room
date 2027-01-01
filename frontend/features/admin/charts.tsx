"use client";

// Small SVG charts for the admin student pages. No chart library: plain SVG with CSS
// entrance animations (see .viz-* in globals.css; reduced motion turns them off) and a
// hover tooltip on every mark. Colours come from student-meta.ts and follow the entity.

import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export const INK = { grid: "#e7e7e7", axis: "#c2c2c2", muted: "#666666", other: "#a3acb9" };

function Tooltip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs shadow-card"
      style={{ left: `clamp(3rem, ${x}%, 100% - 3rem)`, top: `${y}%`, marginTop: -8 }}
    >
      {children}
    </div>
  );
}

export function Legend({ items, className }: { items: { label: string; color: string; value?: ReactNode }[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-soft", className)}>
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: i.color }} aria-hidden />
          {i.label}
          {i.value !== undefined && <span className="tabular font-semibold text-ink">{i.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ donut */

export interface Slice {
  label: string;
  value: number;
  color: string;
}

/** Part-to-whole for up to 6 slices. Fold the tail into "Other" before passing it in. */
export function Donut({
  data,
  centerLabel,
  centerValue,
  size = 168,
  stacked = false,
  format = (v: number) => v.toLocaleString("en-US"),
}: {
  data: Slice[];
  centerLabel: string;
  centerValue?: ReactNode;
  size?: number;
  /** Legend under the ring (for narrow cards) instead of beside it. */
  stacked?: boolean;
  format?: (v: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((a, d) => a + d.value, 0);
  const shown = data.filter((d) => d.value > 0);
  const gap = shown.length > 1 ? 0.6 : 0; // surface gap between slices, in % of the ring
  const pcts = shown.map((d) => (total ? (d.value / total) * 100 : 0));
  const arcs = shown.map((d, i) => ({
    ...d,
    pct: pcts[i],
    start: pcts.slice(0, i).reduce((a, p) => a + p, 0),
    len: Math.max(0, pcts[i] - gap),
  }));
  const active = hover !== null ? arcs[hover] : null;
  return (
    <div className={cn("flex flex-col items-center gap-5", !stacked && "sm:flex-row")}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" role="img" aria-label={`${centerLabel}: ${arcs.map((a) => `${a.label} ${format(a.value)}`).join(", ")}`}>
          <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#eef2f7" strokeWidth="5" />
          {arcs.map((a, i) => (
            <circle
              key={a.label}
              cx="21"
              cy="21"
              r="15.9155"
              fill="none"
              pathLength={100}
              stroke={a.color}
              strokeWidth={hover === i ? 6.4 : 5}
              strokeDasharray={`${a.len} ${100 - a.len}`}
              strokeDashoffset={-a.start}
              className="viz-donut cursor-pointer transition-[stroke-width] duration-200"
              style={{ animationDelay: `${i * 90}ms` }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="tabular text-2xl font-bold text-forest-950">
              {active ? `${Math.round(active.pct)}%` : (centerValue ?? format(total))}
            </p>
            <p className="max-w-[90px] truncate text-[11px] font-semibold text-muted">{active ? active.label : centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-1.5 text-sm">
        {data.map((d) => {
          const i = arcs.findIndex((a) => a.label === d.label);
          return (
            <li
              key={d.label}
              className={cn("flex items-center gap-2 rounded-md px-1.5 py-0.5 transition-colors", i >= 0 && hover === i && "bg-paper")}
              onMouseEnter={() => i >= 0 && setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
              <span className="min-w-0 flex-1 truncate text-ink-soft">{d.label}</span>
              <span className="tabular font-semibold text-ink">{format(d.value)}</span>
              <span className="tabular w-10 text-right text-xs text-muted">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ horizontal bars */

export interface HBar {
  label: string;
  value: number;
  color?: string;
  sub?: ReactNode;
  /** Text shown at the end of the bar. Defaults to the value. */
  display?: ReactNode;
}

/** Ranked magnitude. One series = one colour (pass `color`); `max` fixes the scale (e.g. 100 for %). */
export function HBars({ data, color = "#257de0", max, empty = "No data yet" }: { data: HBar[]; color?: string; max?: number; empty?: string }) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d, i) => (
        <li key={d.label} className="group">
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-ink-soft">
              {d.label}
              {d.sub && <span className="ml-1.5 text-xs text-muted">{d.sub}</span>}
            </span>
            <span className="tabular shrink-0 font-semibold text-ink">{d.display ?? d.value.toLocaleString("en-US")}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-sage-100">
            <div
              className="viz-grow-x h-full rounded-full transition-[filter] group-hover:brightness-110"
              style={{ width: `${Math.max(d.value > 0 ? 2 : 0, (d.value / top) * 100)}%`, background: d.color ?? color, animationDelay: `${i * 60}ms` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ columns over time */

export interface Column {
  key: string;
  label: string;
  value: number;
}

/** Daily counts as thin columns with a hover tooltip. */
export function Columns({
  data,
  color = "#257de0",
  height = 160,
  unit,
  tickEvery = 7,
}: {
  data: Column[];
  color?: string;
  height?: number;
  unit: [string, string];
  tickEvery?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const nice = niceMax(max);
  const W = 100 / data.length;
  const h = hover !== null ? data[hover] : null;
  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="tabular flex flex-col justify-between text-right text-[10px] text-muted" style={{ height }}>
          <span>{nice}</span>
          <span>{nice / 2}</span>
          <span>0</span>
        </div>
        <div className="relative flex-1" style={{ height }} onMouseLeave={() => setHover(null)}>
          {[0, 50, 100].map((p) => (
            <span key={p} className="absolute inset-x-0 h-px" style={{ top: `${p}%`, background: p === 100 ? INK.axis : INK.grid }} aria-hidden />
          ))}
          <div className="absolute inset-0 flex items-end">
            {data.map((d, i) => (
              <div
                key={d.key}
                className="flex h-full items-end justify-center"
                style={{ width: `${W}%` }}
                onMouseEnter={() => setHover(i)}
                aria-label={`${d.label}: ${d.value} ${d.value === 1 ? unit[0] : unit[1]}`}
                role="img"
              >
                <div
                  className="viz-grow-y w-[62%] max-w-[18px] rounded-t-[4px] transition-opacity"
                  style={{
                    height: `${(d.value / nice) * 100}%`,
                    minHeight: d.value > 0 ? 3 : 0,
                    background: color,
                    opacity: hover === null || hover === i ? 1 : 0.45,
                    animationDelay: `${i * 18}ms`,
                  }}
                />
              </div>
            ))}
          </div>
          {h && (
            <Tooltip x={(hover! + 0.5) * W} y={100 - (h.value / nice) * 100}>
              <span className="font-semibold text-ink">{h.value.toLocaleString("en-US")}</span>{" "}
              <span className="text-muted">{h.value === 1 ? unit[0] : unit[1]}</span>
              <span className="block text-muted">{h.label}</span>
            </Tooltip>
          )}
        </div>
      </div>
      <div className="relative ml-7 mt-1.5 h-4 text-[10px] text-muted">
        {data.map((d, i) =>
          (data.length - 1 - i) % tickEvery === 0 ? (
            <span key={d.key} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `clamp(1.25rem, ${(i + 0.5) * W}%, 100% - 1.25rem)` }}>
              {d.label}
            </span>
          ) : null,
        )}
      </div>
    </div>
  );
}

function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return Math.ceil((m * p) / 2) * 2;
  return v;
}

/* ------------------------------------------------------------------ line (0-100 %) */

export interface Point {
  key: string;
  value: number;
  label: string;
  sub?: string;
  color?: string;
}

/** Score % over attempts: 2px line, soft area, markers coloured by feature, crosshair tooltip. */
export function ScoreLine({ data, height = 200, color = "#257de0" }: { data: Point[]; height?: number; color?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId().replace(/:/g, "");
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">No submitted tests yet</p>;
  const n = data.length;
  const X = (i: number) => (n === 1 ? 50 : 4 + (i / (n - 1)) * 92);
  const Y = (v: number) => 100 - v;
  const line = data.map((d, i) => `${i ? "L" : "M"}${X(i)},${Y(d.value)}`).join(" ");
  const area = `${line} L${X(n - 1)},100 L${X(0)},100 Z`;
  const avg = data.reduce((a, d) => a + d.value, 0) / n;
  const h = hover !== null ? data[hover] : null;
  return (
    <div className="flex gap-2">
      <div className="tabular flex flex-col justify-between text-right text-[10px] text-muted" style={{ height }}>
        <span>100%</span>
        <span>50%</span>
        <span>0%</span>
      </div>
      <div
        className="relative flex-1"
        style={{ height }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * 100;
          let best = 0;
          for (let i = 1; i < n; i++) if (Math.abs(X(i) - px) < Math.abs(X(best) - px)) best = i;
          setHover(best);
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`Score trend over ${n} tests, average ${Math.round(avg)}%`}>
          <defs>
            <linearGradient id={`g${gid}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 50, 100].map((p) => (
            <line key={p} x1="0" x2="100" y1={p} y2={p} stroke={p === 100 ? INK.axis : INK.grid} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2="100" y1={Y(avg)} y2={Y(avg)} stroke={INK.muted} strokeOpacity="0.5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {n > 1 && <path d={area} fill={`url(#g${gid})`} className="viz-fade" />}
          {n > 1 && (
            <path d={line} fill="none" stroke={color} strokeWidth="2" pathLength={1} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="viz-draw" />
          )}
          {h && <line x1={X(hover!)} x2={X(hover!)} y1="0" y2="100" stroke={INK.axis} strokeWidth="1" vectorEffect="non-scaling-stroke" />}
        </svg>
        {/* Markers in HTML so they stay round on a stretched SVG. */}
        {data.map((d, i) => (
          <span
            key={d.key}
            className="viz-pop absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white transition-transform"
            style={{
              left: `${X(i)}%`,
              top: `${Y(d.value)}%`,
              background: d.color ?? color,
              transform: `translate(-50%, -50%) scale(${hover === i ? 1.5 : 1})`,
              animationDelay: `${300 + i * 40}ms`,
            }}
            aria-hidden
          />
        ))}
        <span className="absolute right-0 -translate-y-full pb-0.5 text-[10px] font-semibold text-muted" style={{ top: `${Y(avg)}%` }}>
          avg {Math.round(avg)}%
        </span>
        {h && (
          <Tooltip x={X(hover!)} y={Y(h.value)}>
            <span className="font-semibold text-ink">{Math.round(h.value)}%</span> <span className="text-muted">{h.sub}</span>
            <span className="block max-w-[220px] truncate text-muted">{h.label}</span>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
