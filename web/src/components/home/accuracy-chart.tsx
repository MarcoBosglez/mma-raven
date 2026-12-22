"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import type { AccuracyRow } from "@/lib/derive";
import { shortDate } from "@/lib/format";

const HEIGHT = 250;
const TOP = 20;
const BOTTOM = 220;

// The running total moves little, so it gets a 40–80% axis, wider only
// if the line needs it: the first cards can land anywhere.
function runningAxis(points: AccuracyRow[]) {
  const values = points.map((p) => p.running);
  const min = Math.min(40, Math.floor(Math.min(...values) / 10) * 10);
  const max = Math.max(80, Math.ceil(Math.max(...values) / 10) * 10);
  return {
    min,
    max,
    ticks: Array.from({ length: (max - min) / 10 + 1 }, (_, i) => min + i * 10),
  };
}

// The chart is drawn at its real pixel width, so text stays the same
// size on a phone instead of shrinking with the drawing.
function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(260, entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

// Our share of right picks over the recent cards, counted up card by card.
export function AccuracyChart({ points }: { points: AccuracyRow[] }) {
  const { t, locale } = useLocale();
  const [ref, width] = useWidth(640);
  const [hovered, setHovered] = useState<number | null>(null);

  const axis = runningAxis(points);

  // The line needs space on the right for its end label.
  const plotLeft = 40;
  const plotRight = width - 72;
  const inset = 10;
  const step =
    (plotRight - plotLeft - inset * 2) / Math.max(1, points.length - 1);
  const x = (i: number) => plotLeft + inset + i * step;
  const y = (pct: number) =>
    BOTTOM - ((pct - axis.min) / (axis.max - axis.min)) * (BOTTOM - TOP);

  // Date labels are about 40px wide; skip some when the cards are closer
  // than that, always keeping the latest.
  const labelEvery = Math.ceil(44 / step);

  const last = points[points.length - 1];
  const active = hovered === null ? null : points[hovered];

  return (
    <div ref={ref} className="relative mt-4">
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        aria-hidden="true"
        className="mt-1.5 block h-[250px] w-full overflow-visible font-mono"
        onPointerLeave={() => setHovered(null)}
      >
        {axis.ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={plotLeft}
              x2={plotRight}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--line)"
            />
            <text
              x={plotLeft - 8}
              y={y(tick) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--ink2)"
            >
              {tick}%
            </text>
          </g>
        ))}

        {hovered !== null && (
          <line
            x1={x(hovered)}
            x2={x(hovered)}
            y1={TOP}
            y2={BOTTOM}
            stroke="var(--ink2)"
            opacity=".5"
          />
        )}
        <>
          {/* The raven's gradient along the line, and a yellow arrowhead with the latest number at its end. */}
          <defs>
            <linearGradient id="accuracy-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4656ff" />
              <stop offset=".5" stopColor="#8a5cff" />
              <stop offset="1" stopColor="#21c7b8" />
            </linearGradient>
          </defs>
          <polyline
            points={points
              .map((p, i) => `${x(i).toFixed(1)},${y(p.running).toFixed(1)}`)
              .join(" ")}
            fill="none"
            stroke="url(#accuracy-sheen)"
            strokeWidth="4"
            strokeLinejoin="miter"
          />
          {hovered !== null && (
            <circle
              cx={x(hovered)}
              cy={y(points[hovered].running)}
              r="5"
              fill="var(--eye)"
            />
          )}
          <polygon
            points={`${x(points.length - 1) - 7},${y(last.running) - 7} ${x(points.length - 1) + 7},${y(last.running)} ${x(points.length - 1) - 7},${y(last.running) + 7}`}
            fill="var(--eye)"
          />
          <text
            x={x(points.length - 1) + 12}
            y={y(last.running) + 7}
            fontSize="20"
            fontWeight="900"
            fontStyle="italic"
            fill="var(--eye)"
            fontFamily="var(--font-display)"
          >
            {last.running.toFixed(1)}%
          </text>
        </>
        {/* What guessing would get. */}
        <line
          x1={plotLeft}
          x2={plotRight}
          y1={y(50)}
          y2={y(50)}
          stroke="var(--ink)"
          strokeDasharray="5 5"
          opacity=".7"
        />

        {points.map((p, i) => (
          <g key={p.id}>
            {(points.length - 1 - i) % labelEvery === 0 && (
              <text
                x={x(i)}
                y="244"
                textAnchor="middle"
                fontSize="10.5"
                fill="var(--ink2)"
              >
                {shortDate(p.date, locale)}
              </text>
            )}
            <rect
              x={x(i) - step / 2}
              y="0"
              width={step}
              height={HEIGHT}
              fill="transparent"
              onPointerEnter={() => setHovered(i)}
            />
          </g>
        ))}
      </svg>

      {active && hovered !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 z-10 border border-line bg-bg px-3 py-2 text-xs whitespace-nowrap shadow-lg"
          // Opens toward the side with more room.
          style={
            x(hovered) < width / 2
              ? { left: x(hovered) + 14 }
              : { right: width - x(hovered) + 14 }
          }
        >
          <div className="font-mono text-ink2">
            {shortDate(active.date, locale)}
          </div>
          <b className="mt-1 block font-mono text-eye">
            {active.running.toFixed(1)}%
          </b>
        </div>
      )}

      {/* The same numbers for screen readers. */}
      <div className="sr-only">
        <table>
          <caption>{t.accuracy.runningTitle}</caption>
          <thead>
            <tr>
              <th scope="col">{t.accuracy.cardColumn}</th>
              <th scope="col">{t.accuracy.right}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.id}>
                <th scope="row">{shortDate(p.date, locale)}</th>
                <td>{p.running.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
