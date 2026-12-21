"use client";

import { useEffect, useState } from "react";
import ProjectCard from "./ProjectCard";
import { PROJECT_STATUSES, type Project, type ProjectStatus, type ProjectsPageContent } from "@/lib/types";

type Tab = "all" | ProjectStatus;

/** Projects page: All / Ongoing / Upcoming / Completed, kept in the URL hash (#ongoing) so tabs can be linked. */
export default function ProjectTabs({ projects, sections }: { projects: Project[]; sections: ProjectsPageContent["sections"] }) {
  const [tab, setTab] = useState<Tab>("all");

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1) as Tab;
      setTab(PROJECT_STATUSES.includes(h as ProjectStatus) ? h : "all");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const choose = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", t === "all" ? window.location.pathname : `#${t}`);
  };

  const groups = PROJECT_STATUSES.map((s) => ({ status: s, items: projects.filter((p) => p.status === s) }));
  const shown = tab === "all" ? groups : groups.filter((g) => g.status === tab);
  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: "all", label: "All projects", n: projects.length },
    ...groups.map((g) => ({ id: g.status as Tab, label: sections[g.status].title, n: g.items.length })),
  ];

  return (
    <>
      <div className="sticky top-[64px] z-30 -mx-5 sm:top-[68px] border-b border-ink/10 bg-white/90 px-5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div className="no-scrollbar flex gap-2 overflow-x-auto py-3 sm:py-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => choose(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold sm:gap-2.5 sm:px-5 sm:py-2.5 sm:text-sm transition ${
                tab === t.id ? "bg-brass text-white shadow-[0_10px_24px_-12px_rgba(11,127,123,.8)]" : "text-ink-500 hover:bg-paper-2 hover:text-brass-dark"
              }`}
            >
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-[11px] ${tab === t.id ? "bg-white/15" : "bg-ink/5"}`}>{t.n}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.map((g) => (
        <section key={g.status} id={tab === "all" ? g.status : undefined} className="scroll-mt-40 pt-12 sm:pt-20">
          <div className="flex flex-col gap-3 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:pb-8">
            <div>
              <p className="eyebrow">{g.items.length} {g.items.length === 1 ? "project" : "projects"}</p>
              <h2 className="h-section mt-4">{sections[g.status].title}</h2>
            </div>
            {sections[g.status].text && <p className="max-w-md text-sm text-ink-500 sm:text-base">{sections[g.status].text}</p>}
          </div>
          {g.items.length ? (
            // "All" shows each stage as a swipeable row on phones; a single stage shows a full list.
            <div className={`mt-8 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3 ${tab === "all" ? "rail" : "grid gap-6 sm:gap-8"}`}>
              {g.items.map((p, i) => (
                <ProjectCard key={p._id} project={p} delay={(i % 3) * 100} />
              ))}
            </div>
          ) : (
            <p className="mt-10 rounded-3xl border border-dashed border-ink/15 p-12 text-center text-ink-500">
              New projects coming soon. Stay tuned.
            </p>
          )}
        </section>
      ))}
    </>
  );
}
