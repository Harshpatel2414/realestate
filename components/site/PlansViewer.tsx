"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import Img from "./Img";
import Lightbox from "./Lightbox";

type Plan = { title: string; subtitle: string; image: string };

/** Architecture / floor plans: tabs on the left, the drawing on the right, click to enlarge. */
export default function PlansViewer({ plans }: { plans: Plan[] }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const plan = plans[active];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="no-scrollbar flex gap-3 overflow-x-auto lg:col-span-4 lg:flex-col">
        {plans.map((p, i) => (
          <button
            key={p.title + i}
            onClick={() => setActive(i)}
            className={`shrink-0 rounded-2xl border px-6 py-5 text-left transition duration-300 ${
              i === active ? "border-brass bg-brass text-white" : "border-ink/10 bg-white hover:border-coral/50"
            }`}
          >
            <span className={`block text-[11px] font-semibold uppercase tracking-[0.2em] ${i === active ? "text-white/75" : "text-brass"}`}>
              Plan {String(i + 1).padStart(2, "0")}
            </span>
            <span className="mt-1 block font-display text-xl">{p.title}</span>
            {p.subtitle && <span className={`mt-1 block text-sm ${i === active ? "text-white/60" : "text-ink-500"}`}>{p.subtitle}</span>}
          </button>
        ))}
      </div>
      <button
        onClick={() => setZoom(true)}
        className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-ink/10 bg-white lg:col-span-8"
        aria-label={`Enlarge ${plan.title}`}
      >
        <Img key={plan.image} src={plan.image} alt={plan.title} fill sizes="(min-width:1024px) 60vw, 100vw" className="animate-fade-up object-contain p-6 [animation-duration:.5s]" />
        <span className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full bg-brass px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-coral">
          <Maximize2 size={14} /> Enlarge
        </span>
      </button>
      {zoom && (
        <Lightbox
          light
          images={plans.map((p) => ({ url: p.image, caption: p.title }))}
          index={active}
          onChange={setActive}
          onClose={() => setZoom(false)}
        />
      )}
    </div>
  );
}
