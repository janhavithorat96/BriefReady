export const BRIEF_FIELDS = [
  { key: "purpose", label: "Purpose", shortLabel: "Purpose", rows: 2 },
  { key: "pages", label: "Pages", shortLabel: "Pages", rows: 2 },
  { key: "features", label: "Features", shortLabel: "Features", rows: 2 },
  { key: "deadline", label: "Deadline", shortLabel: "Deadline", rows: 1 },
  { key: "content_responsibility", label: "Content responsibility", shortLabel: "Content", rows: 2 },
];

export const STATUS_STYLES = {
  confirmed: {
    label: "Confirmed",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
    pillActive: "bg-emerald-600 text-white shadow-sm",
    pillIdle: "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200",
    accentBar: "bg-emerald-500",
    iconWrap: "bg-emerald-100 text-emerald-700",
    quote: "border-l-2 border-emerald-400 bg-emerald-50/60 text-slate-700",
  },
  unclear: {
    label: "Unclear",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20",
    pillActive: "bg-amber-500 text-white shadow-sm",
    pillIdle: "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-amber-50 hover:text-amber-800 hover:ring-amber-200",
    accentBar: "bg-amber-500",
    iconWrap: "bg-amber-100 text-amber-700",
  },
  missing: {
    label: "Missing",
    dot: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
    pillActive: "bg-rose-600 text-white shadow-sm",
    pillIdle: "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:ring-rose-200",
    accentBar: "bg-rose-500",
    iconWrap: "bg-rose-100 text-rose-700",
  },
};

export function calculateReadiness(items) {
  const total = BRIEF_FIELDS.length;
  const confirmedCount = items.filter((item) => item.status === "confirmed").length;
  const percentage = Math.round((confirmedCount / total) * 100);
  return { confirmedCount, total, percentage };
}

export function getReadinessLabel(percentage) {
  if (percentage === 100) return "Ready to kick off";
  if (percentage >= 60) return "Almost ready";
  if (percentage >= 40) return "Needs a few answers";
  return "Early draft — clarify scope";
}

export function formatBriefForCopy(brief) {
  const lines = BRIEF_FIELDS.map(({ key, label }) => {
    const value = (brief[key] || "").trim();
    return `${label}: ${value || "Not confirmed yet"}`;
  });
  return `Project Brief\n\n${lines.join("\n\n")}`;
}

export function formatQuestionsForCopy(items) {
  const openItems = items.filter(
    (item) => (item.status === "unclear" || item.status === "missing") && item.question
  );
  if (openItems.length === 0) return "";
  const lines = openItems.map((item, index) => `${index + 1}. ${item.question}`);
  return `Hi, thanks for sharing the details! Before we finalize the scope, could you clarify a few points?\n\n${lines.join("\n")}\n\nThanks!`;
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!copied) {
    throw new Error("Copy failed.");
  }
}
