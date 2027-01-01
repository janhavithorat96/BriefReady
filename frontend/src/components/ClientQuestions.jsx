import { STATUS_STYLES, formatQuestionsForCopy } from "../utils/briefText.js";
import CopyButton from "./CopyButton.jsx";
import { CheckCircleIcon, MessageIcon } from "./Icons.jsx";

export default function ClientQuestions({ items }) {
  const openItems = items.filter(
    (item) => (item.status === "unclear" || item.status === "missing") && item.question
  );

  return (
    <section className="rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-cyan-50/70 p-5 shadow-[0_6px_24px_rgb(79,70,229,0.08)] ring-1 ring-indigo-200/70">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
            <MessageIcon />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Client Questions</h2>
            <p className="text-xs text-slate-500">
              {openItems.length > 0
                ? `${openItems.length} quick follow-up${openItems.length === 1 ? "" : "s"} ready to send`
                : "Everything is clear"}
            </p>
          </div>
        </div>
        {openItems.length > 0 && (
          <CopyButton
            label="Copy questions"
            getText={() => formatQuestionsForCopy(items)}
          />
        )}
      </div>

      {openItems.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
          All 5 brief items are confirmed. No follow-up questions needed.
        </div>
      ) : (
        <ol className="divide-y divide-indigo-100/80 overflow-hidden rounded-xl bg-white/90 ring-1 ring-indigo-100">
          {openItems.map((item, index) => {
            const style = STATUS_STYLES[item.status];
            return (
              <li key={item.key} className="flex items-start justify-between gap-3 px-4 py-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold tabular-nums text-indigo-700">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed text-slate-800">{item.question}</span>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                  {style.label}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
