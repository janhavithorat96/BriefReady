import { useState } from "react";
import { analyzeClientMessage } from "./api.js";
import ClientQuestions from "./components/ClientQuestions.jsx";
import EditableBrief from "./components/EditableBrief.jsx";
import {
  AlertTriangleIcon,
  BrandIcon,
  CheckCircleIcon,
  QuestionCircleIcon,
} from "./components/Icons.jsx";
import MessageInput from "./components/MessageInput.jsx";
import ReadinessMeter from "./components/ReadinessMeter.jsx";
import RequirementsList from "./components/RequirementsList.jsx";
import { BRIEF_FIELDS, calculateReadiness } from "./utils/briefText.js";

const EMPTY_BRIEF = Object.fromEntries(BRIEF_FIELDS.map(({ key }) => [key, ""]));

export default function App() {
  const [message, setMessage] = useState("");
  const [items, setItems] = useState(null);
  const [brief, setBrief] = useState(EMPTY_BRIEF);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!message.trim()) {
      setError("Please paste a client message before analyzing.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const result = await analyzeClientMessage(message);
      setItems(result.items);
      setBrief(result.brief);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setMessage("");
    setItems(null);
    setBrief(EMPTY_BRIEF);
    setError("");
  }

  function handleLoadSample(text) {
    setMessage(text);
    setItems(null);
    setBrief(EMPTY_BRIEF);
    setError("");
  }

  function handleBriefFieldChange(key, value) {
    setBrief((prev) => ({ ...prev, [key]: value }));
  }

  const readiness = items ? calculateReadiness(items) : null;

  return (
    <div className="min-h-screen text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-sm shadow-indigo-600/25">
              <BrandIcon />
            </span>
            <div>
              <h1 className="text-base font-bold leading-none tracking-tight text-slate-900">
                BriefReady
              </h1>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                Client message to brief
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 sm:flex">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">1. Paste</span>
            <span className="text-slate-300">/</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">2. Review</span>
            <span className="text-slate-300">/</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">3. Copy</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-12 pt-7 sm:px-6">
        <div className="mb-7 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Turn messy client messages into{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
              clear briefs.
            </span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Spot what is confirmed, unclear, or missing before you quote—and copy ready-to-send questions in one click.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <MessageInput
              message={message}
              onChange={(value) => {
                setMessage(value);
                if (error) setError("");
              }}
              onAnalyze={handleAnalyze}
              onClear={handleClear}
              onLoadSample={handleLoadSample}
              loading={loading}
              error={error}
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            {!items ? (
              <div className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(15,23,42,0.05)] ring-1 ring-slate-200/80">
                <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-7 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    What you get
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold tracking-tight">
                    A 5-point project brief backed by exact quotes
                  </h3>
                  <p className="mt-1.5 max-w-lg text-sm text-slate-300">
                    Choose SpiceRoute Tiffins or Kaveri Handlooms on the left, or paste your own message and hit Analyze.
                  </p>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200/80">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                        <CheckCircleIcon />
                      </span>
                      <p className="mt-3 text-sm font-semibold text-emerald-900">Confirmed</p>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-800/80">
                        Clearly stated with the exact source sentence.
                      </p>
                    </div>

                    <div className="rounded-xl bg-amber-50/80 p-4 ring-1 ring-amber-200/80">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white">
                        <AlertTriangleIcon />
                      </span>
                      <p className="mt-3 text-sm font-semibold text-amber-900">Unclear</p>
                      <p className="mt-1 text-xs leading-relaxed text-amber-800/80">
                        Vague or conflicting notes flagged for review.
                      </p>
                    </div>

                    <div className="rounded-xl bg-rose-50/70 p-4 ring-1 ring-rose-200/80">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                        <QuestionCircleIcon />
                      </span>
                      <p className="mt-3 text-sm font-semibold text-rose-900">Missing</p>
                      <p className="mt-1 text-xs leading-relaxed text-rose-800/80">
                        Details not mentioned, paired with follow-up questions.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      5 brief areas checked
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {BRIEF_FIELDS.map(({ key, label }) => (
                        <span
                          key={key}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <ReadinessMeter
                  items={items}
                  confirmedCount={readiness.confirmedCount}
                  total={readiness.total}
                  percentage={readiness.percentage}
                />
                <RequirementsList items={items} />
                <EditableBrief items={items} brief={brief} onFieldChange={handleBriefFieldChange} />
                <ClientQuestions items={items} />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
