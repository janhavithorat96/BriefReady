import { BRIEF_FIELDS, STATUS_STYLES, formatBriefForCopy } from "../utils/briefText.js";
import CopyButton from "./CopyButton.jsx";
import { DocumentIcon } from "./Icons.jsx";

export default function EditableBrief({ items, brief, onFieldChange }) {
  const statusByKey = Object.fromEntries(items.map((item) => [item.key, item.status]));

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(15,23,42,0.06)] ring-1 ring-slate-200/80">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50/90 via-white to-sky-50/70 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <DocumentIcon />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Editable Brief</h2>
            <p className="text-xs text-slate-500">Edit any field before sending to your client</p>
          </div>
        </div>
        <CopyButton
          label="Copy brief"
          variant="primary"
          getText={() => formatBriefForCopy(brief)}
        />
      </div>

      <div className="divide-y divide-slate-100 px-5">
        {BRIEF_FIELDS.map(({ key, label, rows }) => {
          const status = statusByKey[key] || "missing";
          const style = STATUS_STYLES[status];

          return (
            <div key={key} className="py-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor={`brief-${key}`}
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  {label}
                </label>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${style.badge}`}>
                  {style.label}
                </span>
              </div>
              <textarea
                id={`brief-${key}`}
                rows={rows}
                value={brief[key] || ""}
                onChange={(e) => onFieldChange(key, e.target.value)}
                placeholder="Not confirmed yet — click to fill in"
                className="w-full resize-y rounded-lg border border-transparent bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 transition-all hover:bg-slate-100/80 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
