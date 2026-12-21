"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ExternalLink, Pencil, Search, Star, Trash2 } from "lucide-react";
import { deleteProject, setProjectFlags } from "@/app/admin/actions";
import { PROJECT_STATUSES, STATUS_LABEL, type Project } from "@/lib/types";

const statusCls = { ongoing: "bg-brass/10 text-brass-dark", upcoming: "bg-sky-50 text-sky-700", completed: "bg-emerald-50 text-emerald-700" };

export default function ProjectsTable({ projects, initialStatus }: { projects: Project[]; initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();

  const rows = useMemo(
    () => projects.filter((p) => (status === "all" || p.status === status) && `${p.title} ${p.city} ${p.location}`.toLowerCase().includes(q.toLowerCase())),
    [projects, status, q]
  );

  const flag = (id: string, f: { published?: boolean; featured?: boolean }) => start(() => setProjectFlags(id, f));
  const remove = (p: Project) => {
    if (confirm(`Delete "${p.title}"? This cannot be undone.`)) start(() => deleteProject(p._id));
  };

  return (
    <div className={`mt-8 overflow-hidden rounded-2xl border border-ink/10 bg-white transition ${pending ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 p-4">
        <div className="flex flex-wrap gap-1">
          {["all", ...PROJECT_STATUSES].map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${status === s ? "bg-ink text-white" : "text-ink-500 hover:bg-paper"}`}>
              {s === "all" ? "All" : STATUS_LABEL[s as Project["status"]]}
              <span className="ml-1.5 opacity-60">{s === "all" ? projects.length : projects.filter((p) => p.status === s).length}</span>
            </button>
          ))}
        </div>
        <label className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects"
            className="w-56 rounded-lg border border-ink/15 py-2 pl-9 pr-3 text-sm outline-none focus:border-brass" />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-xs font-semibold uppercase tracking-wider text-ink-400">
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3 text-center">Featured</th>
              <th className="px-4 py-3 text-center">Published</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {rows.map((p) => (
              <tr key={p._id} className="hover:bg-paper/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/projects/${p._id}`} className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.coverImage} alt="" className="h-12 w-16 rounded-md bg-paper-2 object-cover" />
                    <span>
                      <span className="block font-semibold">{p.title}</span>
                      <span className="text-xs text-ink-500">{[p.location, p.city].filter(Boolean).join(", ")}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-md px-2 py-1 text-xs font-semibold ${statusCls[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => flag(p._id, { featured: !p.featured })} aria-label="Toggle featured" className="rounded-md p-1.5 hover:bg-paper-2">
                    <Star size={17} className={p.featured ? "fill-brass text-brass" : "text-ink-300"} />
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => flag(p._id, { published: !p.published })} aria-label="Toggle published"
                    className={`relative inline-block h-6 w-11 rounded-full transition ${p.published ? "bg-emerald-500" : "bg-ink/15"}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p.published ? "left-[22px]" : "left-0.5"}`} />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/projects/${p._id}`} className="rounded-md p-2 text-ink-500 hover:bg-paper-2 hover:text-ink" title="Edit"><Pencil size={16} /></Link>
                    {p.published && (
                      <a href={`/projects/${p.slug}`} target="_blank" rel="noreferrer" className="rounded-md p-2 text-ink-500 hover:bg-paper-2 hover:text-ink" title="View on site"><ExternalLink size={16} /></a>
                    )}
                    <button onClick={() => remove(p)} className="rounded-md p-2 text-ink-500 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-ink-400">No projects found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
