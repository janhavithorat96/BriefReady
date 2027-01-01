import { SAMPLE_MESSAGES } from "../data/samples.js";
import { AlertTriangleIcon, ArrowRightIcon, MessageIcon, SpinnerIcon } from "./Icons.jsx";

export default function MessageInput({
  message,
  onChange,
  onAnalyze,
  onClear,
  onLoadSample,
  loading,
  error,
}) {
  const wordCount = message.trim() ? message.trim().split(/\s+/).length : 0;

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(15,23,42,0.06)] ring-1 ring-slate-200/80 lg:sticky lg:top-20">
      <div className="h-1.5 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500" />

      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <MessageIcon />
            </span>
            <div>
              <label htmlFor="client-message" className="block text-sm font-semibold text-slate-900">
                Client message
              </label>
              <p className="text-xs text-slate-500">Email, WhatsApp, or DM</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-600">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
        </div>

        <div className="mb-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Try a sample message
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SAMPLE_MESSAGES.map((sample) => {
              const isActive = message === sample.text;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onLoadSample(sample.text)}
                  disabled={loading}
                  className={`flex flex-col items-start rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-600"
                      : "bg-slate-50 text-slate-800 ring-1 ring-slate-200/90 hover:bg-indigo-50/70 hover:ring-indigo-300"
                  }`}
                >
                  <span className="text-xs font-semibold">{sample.label}</span>
                  <span className={`text-[11px] ${isActive ? "text-indigo-100" : "text-slate-500"}`}>
                    {sample.meta}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          id="client-message"
          value={message}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste the client's raw email or DM here..."
          rows={12}
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
        />

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-800 ring-1 ring-inset ring-rose-200"
          >
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onAnalyze}
            disabled={loading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all duration-150 hover:from-indigo-500 hover:to-blue-500 hover:shadow-lg hover:shadow-indigo-600/25 focus:outline-none focus:ring-4 focus:ring-indigo-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {loading ? (
              <>
                <SpinnerIcon />
                Analyzing...
              </>
            ) : (
              <>
                Analyze
                <ArrowRightIcon />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={loading || !message}
            className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Clear
          </button>
        </div>
      </div>
    </section>
  );
}
