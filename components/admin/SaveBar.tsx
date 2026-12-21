"use client";

import { useEffect } from "react";
import { Check, ExternalLink, Loader2 } from "lucide-react";

export type SaveState = { status: "idle" | "saving" | "saved" | "error"; message?: string };

export default function SaveBar({ title, subtitle, dirty, state, onSave, viewHref, children }: {
  title: string; subtitle?: string; dirty: boolean; state: SaveState; onSave: () => void; viewHref?: string; children?: React.ReactNode;
}) {
  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  return (
    <div className="sticky top-0 z-20 -mx-5 mb-8 border-b border-ink/10 bg-[#f4f2ee]/90 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold sm:text-2xl">{title}</h1>
          <p className="mt-0.5 text-sm text-ink-500">
            {state.status === "error" ? (
              <span className="font-medium text-red-600">{state.message}</span>
            ) : state.status === "saved" && !dirty ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700"><Check size={14} /> Saved and live on the website</span>
            ) : dirty ? (
              <span className="font-medium text-amber-700">Unsaved changes</span>
            ) : (
              subtitle
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {children}
          {viewHref && (
            <a href={viewHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2.5 text-sm font-semibold hover:border-ink/40">
              <ExternalLink size={15} /> View
            </a>
          )}
          <button onClick={onSave} disabled={state.status === "saving" || !dirty}
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brass disabled:cursor-not-allowed disabled:opacity-40">
            {state.status === "saving" && <Loader2 size={15} className="animate-spin" />}
            Save & publish
          </button>
        </div>
      </div>
    </div>
  );
}
