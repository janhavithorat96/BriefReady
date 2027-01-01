import { useState } from "react";
import { copyToClipboard } from "../utils/briefText.js";
import { CheckIcon, CopyIcon } from "./Icons.jsx";

export default function CopyButton({ getText, label, variant = "secondary" }) {
  const [status, setStatus] = useState("idle");

  async function handleCopy() {
    try {
      await copyToClipboard(getText());
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 1800);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2000);
    }
  }

  const isCopied = status === "copied";
  const styles = isCopied
    ? "bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-600"
    : variant === "primary"
      ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm hover:from-indigo-500 hover:to-blue-500 focus:ring-indigo-200"
      : "bg-white text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 hover:ring-indigo-300 focus:ring-indigo-100";

  const text = isCopied ? "Copied" : status === "error" ? "Copy failed" : label;

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 focus:outline-none focus:ring-2 active:scale-[0.98] ${styles}`}
    >
      {isCopied ? <CheckIcon /> : <CopyIcon />}
      {text}
    </button>
  );
}
