"use client";

import { useId, useMemo } from "react";
import type { ActivitySparkPoint } from "@/lib/sales/signature-v2-context";
import type { PipelineStageVisual } from "@/lib/sales/signature-visuals";

const STAGE_COLORS = ["#c5a65c", "#c2aa72", "#9a9080", "#6a655c"];

function shortAxisLabel(label: string): string {
  return label.replace(/, \d{4}$/, "");
}

export function FlagshipPipelineDonut({ stages }: { stages: PipelineStageVisual[] }) {
  const total = stages.reduce((n, s) => n + s.count, 0) || 1;
  let offset = 0;
  const r = 48;
  const c = 2 * Math.PI * r;

  return (
    <div className="kxd-flagship-donut" aria-label="Pipeline distribution by stage">
      <svg viewBox="0 0 120 120" width="128" height="128" role="img">
        <circle r={r} cx="60" cy="60" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="12" />
        {stages.map((stage, i) => {
          const frac = stage.count / total;
          const dash = frac * c;
          const el = (
            <circle
              key={stage.id}
              r={r}
              cx="60"
              cy="60"
              fill="none"
              stroke={STAGE_COLORS[i % STAGE_COLORS.length]}
              strokeWidth="12"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 60 60)"
            />
          );
          offset += dash;
          return el;
        })}
        <text x="60" y="56" textAnchor="middle" className="kxd-flagship-donut__center">
          {total}
        </text>
        <text x="60" y="72" textAnchor="middle" className="kxd-flagship-donut__sub">
          open
        </text>
      </svg>
      <ul className="kxd-flagship-donut__legend">
        {stages.map((s, i) => (
          <li key={s.id}>
            <span className="kxd-flagship-donut__swatch" style={{ background: STAGE_COLORS[i % STAGE_COLORS.length] }} />
            {s.label} · {s.count}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FlagshipActivitySeries({ points }: { points: ActivitySparkPoint[] }) {
  const gradientId = useId().replace(/:/g, "");
  const series = useMemo(() => (points.length ? points : []), [points]);

  if (series.length === 0) {
    return (
      <div className="kxd-flagship-chart-wrap">
        <p className="kxd-flagship-chart-heading">Logged sales activities</p>
        <p className="kxd-flagship-chart-sub">Last 14 days · verified events in system of record</p>
        <p className="kxd-flagship-empty kxd-flagship-chart-empty">No logged activities in this window.</p>
      </div>
    );
  }

  const max = Math.max(1, ...series.map((p) => p.count));
  const padL = 26;
  const padR = 10;
  const padB = 34;
  const padT = 10;
  const w = 400;
  const h = 112;
  const innerW = w - padL - padR;
  const innerH = h - padB - padT;
  const denom = Math.max(1, series.length - 1);
  const step = innerW / denom;

  const coords = series.map((p, i) => {
    const x = padL + i * step;
    const y = padT + innerH - (p.count / max) * innerH;
    return { x, y, ...p };
  });

  const line = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const lastX = coords[coords.length - 1]?.x ?? padL;
  const area = `${padL},${padT + innerH} ${line} ${lastX},${padT + innerH}`;

  const tickIndices =
    series.length === 1
      ? [0]
      : [0, Math.floor((series.length - 1) / 2), series.length - 1].filter(
          (v, i, arr) => arr.indexOf(v) === i,
        );

  const totalActivities = series.reduce((n, p) => n + p.count, 0);

  return (
    <div className="kxd-flagship-chart-wrap">
      <p className="kxd-flagship-chart-heading">Logged sales activities</p>
      <p className="kxd-flagship-chart-sub">Last 14 days · verified events in system of record</p>
      <div className="kxd-flagship-chart-plot">
        <svg
          className="kxd-flagship-chart-responsive"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Activity trend fourteen days, ${totalActivities} total events`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c2aa72" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#c2aa72" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((frac) => {
            const y = padT + innerH * (1 - frac);
            const val = Math.round(max * frac);
            return (
              <g key={frac}>
                <line x1={padL} y1={y} x2={w - padR} y2={y} className="kxd-flagship-series__grid" />
                <text x={padL - 5} y={y + 2.5} textAnchor="end" className="kxd-flagship-series__axis-label">
                  {val}
                </text>
              </g>
            );
          })}
          {series.length > 1 ? <polygon points={area} fill={`url(#${gradientId})`} className="kxd-flagship-series__area" /> : null}
          {series.length > 1 ? <polyline points={line} className="kxd-flagship-series__line" /> : null}
          {coords.map((c) =>
            c.count > 0 ? <circle key={c.dayKey} cx={c.x} cy={c.y} r={2.75} fill="#c5a65c" /> : null,
          )}
          {series.length === 1 && coords[0] ? (
            <circle cx={coords[0].x} cy={coords[0].y} r={4} fill="#c5a65c" />
          ) : null}
          {tickIndices.map((i) => {
            const pt = coords[i];
            if (!pt) return null;
            const anchor = i === 0 ? "start" : i === series.length - 1 ? "end" : "middle";
            const dx = i === 0 ? padL : i === series.length - 1 ? lastX : pt.x;
            return (
              <text
                key={pt.dayKey}
                x={dx}
                y={h - 10}
                textAnchor={anchor}
                className="kxd-flagship-series__axis-label kxd-flagship-series__axis-label--date"
              >
                {shortAxisLabel(pt.label)}
              </text>
            );
          })}
        </svg>
      </div>
      <p className="kxd-flagship-chart-data-summary" aria-live="polite">
        {totalActivities} logged {totalActivities === 1 ? "activity" : "activities"} across {series.length} days shown.
      </p>
    </div>
  );
}