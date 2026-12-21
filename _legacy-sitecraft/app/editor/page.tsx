"use client";

import dynamic from "next/dynamic";

const Builder = dynamic(() => import("@/components/Builder"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[100dvh] max-h-[100dvh] overflow-hidden flex-col items-center justify-center bg-[#f1f4f9] text-slate-700 font-medium">
      <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-xl border border-slate-200">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
        <span className="text-xs font-bold text-slate-700">Loading website builder…</span>
      </div>
    </div>
  ),
});

export default function EditorPage() {
  return <Builder />;
}
