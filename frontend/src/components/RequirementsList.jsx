import { useState } from "react";
import { STATUS_STYLES } from "../utils/briefText.js";
import { StatusIcon } from "./Icons.jsx";

const FILTERS = ["all", "confirmed", "unclear", "missing"];

export default function RequirementsList({ items }) {
  const [filter, setFilter] = useState("all");

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.status === filter);

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-0.5">
        <h2 className="text-base font-bold tracking-tight text-slate-900">
          Requirements breakdown
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((key) => {
            const isActive = filter === key;
            const count =
              key === "all"
                ? items.length
                : items.filter((item) => item.status === key).length;

            const styleClass =
              key === "all"
                ? isActive
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                : isActive
                  ? STATUS_STYLES[key].pillActive
                  : STATUS_STYLES[key].pillIdle;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-150 ${styleClass}`}
              >
                {key === "all" ? "All" : STATUS_STYLES[key].label}
                <span className="ml-1.5 tabular-nums opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <p className="rounded-xl bg-white/80 px-4 py-6 text-center text-sm text-slate-500 ring-1 ring-slate-200/70">
          No items in this group.
        </p>
      ) : (
        <ul className="space-y-3">
          {visibleItems.map((item) => {
            const style = STATUS_STYLES[item.status];
            return (
              <li
                key={item.key}
                className="relative overflow-hidden rounded-xl bg-white p-4 pl-5 shadow-[0_2px_12px_rgb(15,23,42,0.04)] ring-1 ring-slate-200/80 transition-shadow hover:shadow-[0_6px_20px_rgb(15,23,42,0.07)]"
              >
                <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1.5 ${style.accentBar}`} />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}>
                      <StatusIcon status={item.status} />
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900">{item.label}</h3>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                    {style.label}
                  </span>
                </div>

                {item.summary && (
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{item.summary}</p>
                )}

                {item.status === "confirmed" && item.source_sentence && (
                  <blockquote className={`mt-3 rounded-r-lg px-3 py-2 text-xs leading-relaxed ${style.quote}`}>
                    <span className="font-semibold text-emerald-800">Source: </span>
                    &ldquo;{item.source_sentence}&rdquo;
                  </blockquote>
                )}

                {item.status !== "confirmed" && item.reason && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{item.reason}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
