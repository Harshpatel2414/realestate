import { Check } from "lucide-react";

const STAGES: [label: string, doneAt: number][] = [
  ["Foundation", 15],
  ["Structure", 55],
  ["Finishing", 85],
  ["Handover", 100],
];

/** Construction progress bar with stage markers, derived from a single percentage. */
export default function ProgressStages({ progress }: { progress: number }) {
  const current = STAGES.findIndex(([, at]) => progress < at);
  return (
    <div data-reveal className="mt-12 rounded-3xl border border-ink/10 bg-white p-6 sm:p-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-400">Construction progress</p>
          <p className="mt-1 text-sm text-ink-500">Currently: <span className="font-semibold text-ink">{current === -1 ? "Ready" : STAGES[current][0]}</span></p>
        </div>
        <p className="text-gradient font-display text-4xl sm:text-5xl">{progress}%</p>
      </div>
      <div className="relative mt-6 h-2 rounded-full bg-paper-2">
        <div className="h-full rounded-full bg-gradient-to-r from-brass to-coral-light" style={{ width: `${progress}%` }} />
      </div>
      <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STAGES.map(([label], i) => {
          const done = current === -1 || i < current;
          const now = i === current;
          return (
            <li key={label} className="flex items-center gap-2.5 text-sm">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
                done ? "border-brass bg-brass text-white" : now ? "border-coral text-coral" : "border-ink/15 text-ink-300"
              }`}>
                {done ? <Check size={13} strokeWidth={3} /> : <span className={`h-1.5 w-1.5 rounded-full ${now ? "animate-pulse bg-coral" : "bg-ink/20"}`} />}
              </span>
              <span className={done || now ? "font-semibold" : "text-ink-400"}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
