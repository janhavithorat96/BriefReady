import { BRIEF_FIELDS, STATUS_STYLES, getReadinessLabel } from "../utils/briefText.js";

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function ReadinessMeter({ items, confirmedCount, total, percentage }) {
  const dashOffset = RING_CIRCUMFERENCE * (1 - percentage / 100);
  const unclearCount = items.filter((item) => item.status === "unclear").length;
  const missingCount = items.filter((item) => item.status === "missing").length;
  const statusByKey = Object.fromEntries(items.map((item) => [item.key, item.status]));

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-[0_12px_36px_rgb(30,27,75,0.22)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-cyan-500/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-indigo-500/25 blur-2xl"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="readinessRing" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <circle
                cx="48"
                cy="48"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r={RING_RADIUS}
                fill="none"
                stroke="url(#readinessRing)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Brief readiness percentage"
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <span className="text-xl font-bold tabular-nums leading-none">{percentage}%</span>
              <span className="mt-1 text-[10px] font-medium text-indigo-200 tabular-nums">
                {confirmedCount}/{total} clear
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Readiness Meter
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
              {getReadinessLabel(percentage)}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Calculated from verified source sentences only.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 ring-1 ring-inset ring-emerald-400/30">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {confirmedCount} Confirmed
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-200 ring-1 ring-inset ring-amber-400/30">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            {unclearCount} Unclear
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-200 ring-1 ring-inset ring-rose-400/30">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            {missingCount} Missing
          </span>
        </div>
      </div>

      <div className="relative mt-5 grid grid-cols-5 gap-2 border-t border-white/10 pt-4">
        {BRIEF_FIELDS.map(({ key, shortLabel }) => {
          const status = statusByKey[key] || "missing";
          const color = STATUS_STYLES[status].dot;
          return (
            <div key={key} className="flex flex-col gap-1.5">
              <div className={`h-1.5 rounded-full ${color}`} />
              <span className="truncate text-[11px] font-medium text-slate-300">
                {shortLabel}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
