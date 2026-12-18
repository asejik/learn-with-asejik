"use client";

import { useId, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Copy } from "lucide-react";
import { WIDGET_LABEL } from "./WidgetHeader";
import { copyText } from "@/lib/copyText";

type Status = "idle" | "copied" | "blocked";

/** A prompt to try in a chatbot, with a Copy button. If the browser will not
 *  copy, the prompt is selected so the learner can press and hold to copy it. */
export default function PromptCard({ text }: { text: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const promptRef = useRef<HTMLParagraphElement>(null);
  const headingId = useId();

  const copy = async () => {
    const copied = await copyText(text);
    setStatus(copied ? "copied" : "blocked");
    const node = promptRef.current;
    const selection = typeof window === "undefined" ? null : window.getSelection();
    if (!copied && node && selection) {
      const range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <h2 id={headingId} className={WIDGET_LABEL}>
        Prompt to try
      </h2>
      <p
        ref={promptRef}
        data-testid="prompt-text"
        className="rounded-2xl bg-surface-read p-4 sm:p-5 text-base leading-relaxed text-slate-900 whitespace-pre-wrap break-words select-text"
      >
        {text}
      </p>
      <button
        type="button"
        onClick={copy}
        className="min-h-tap px-4 rounded-xl border-2 border-slate-900 bg-white text-sm font-bold text-slate-800 shadow-pop-sm transition hover:bg-brand-50 active:translate-x-0.5 active:translate-y-0.5 inline-flex items-center justify-center gap-2"
      >
        <Copy className="w-4 h-4" aria-hidden="true" />
        <span>Copy prompt</span>
      </button>
      <p role="status" className="text-sm leading-relaxed">
        {status === "copied" && (
          <span className="flex items-start gap-2 text-emerald-800">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>Copied. Paste it into your chatbot.</span>
          </span>
        )}
        {status === "blocked" && (
          <span className="flex items-start gap-2 text-amber-900">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>Copying is blocked on this browser. The prompt above is now selected, so you can copy it yourself: press and hold it on a phone, or use Copy on a computer.</span>
          </span>
        )}
      </p>
    </section>
  );
}
