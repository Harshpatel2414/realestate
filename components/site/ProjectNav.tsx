"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";

/** Sticky in-page navigation for a project. Highlights the section in view and keeps it visible on small screens. */
export default function ProjectNav({ items, brochureHref }: { items: [id: string, label: string][]; brochureHref: string }) {
  const [active, setActive] = useState(items[0]?.[0]);
  const scroller = useRef<HTMLDivElement>(null);
  const ids = items.map(([id]) => id).join(",");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" }
    );
    ids.split(",").forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    // Near the top nothing sits in the observed band, so fall back to the first section.
    const onScroll = () => window.scrollY < 400 && setActive(ids.split(",")[0]);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids]);

  // Keep the active link centred in the horizontally scrolling bar (phones/tablets).
  useEffect(() => {
    const box = scroller.current;
    const link = box?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (box && link) box.scrollTo({ left: link.offsetLeft - box.clientWidth / 2 + link.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <div className="sticky top-[64px] z-30 mt-8 border-y sm:top-[68px] border-ink/10 bg-white/90 backdrop-blur-xl sm:mt-12">
      <div className="wrap flex items-center gap-6">
        <div ref={scroller} className="no-scrollbar flex flex-1 gap-6 overflow-x-auto sm:gap-7">
          {items.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              data-id={id}
              className={`relative shrink-0 py-3.5 text-[11px] sm:py-4 sm:text-[12px] font-semibold uppercase tracking-[0.16em] transition sm:text-[13px] ${
                active === id ? "text-brass-dark" : "text-ink-400 hover:text-coral"
              }`}
            >
              {label}
              <span className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-brass to-coral-light transition-transform duration-300 ${active === id ? "scale-x-100" : "scale-x-0"}`} />
            </a>
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {brochureHref && (
            <a href={brochureHref} className="btn-outline !px-5 !py-2.5 !text-xs"><Download size={14} /> Brochure</a>
          )}
          <a href="#enquire" className="btn-brass !px-5 !py-2.5 !text-xs">Enquire now</a>
        </div>
      </div>
    </div>
  );
}
