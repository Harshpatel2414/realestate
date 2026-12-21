import Link from "next/link";
import { ArrowRight, FileText, FolderKanban, Plus, Settings } from "lucide-react";
import { getAllProjects, getDashboardStats, getEnquiries } from "@/lib/data";
import { STATUS_LABEL } from "@/lib/types";

export default async function Dashboard() {
  const [stats, projects, enquiries] = await Promise.all([getDashboardStats(), getAllProjects(), getEnquiries(6)]);
  const recent = [...projects].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")).slice(0, 5);
  const cards = [
    { label: "Total projects", value: stats.total, href: "/admin/projects" },
    { label: "Ongoing", value: stats.ongoing, href: "/admin/projects?status=ongoing" },
    { label: "Upcoming", value: stats.upcoming, href: "/admin/projects?status=upcoming" },
    { label: "Completed", value: stats.completed, href: "/admin/projects?status=completed" },
    { label: "New enquiries", value: stats.unread, href: "/admin/enquiries", accent: true },
  ];

  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-500">Everything you edit here is published to the live website on save.</p>
        </div>
        <Link href="/admin/projects/new" className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-brass">
          <Plus size={16} /> New project
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-2xl border p-5 transition hover:-translate-y-0.5 ${c.accent ? "border-brass bg-brass text-white" : "border-ink/10 bg-white"}`}>
            <p className={`text-xs font-semibold ${c.accent ? "text-white/80" : "text-ink-500"}`}>{c.label}</p>
            <p className="mt-2 text-3xl font-bold">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Recently updated projects" href="/admin/projects">
          {recent.map((p) => (
            <Link key={p._id} href={`/admin/projects/${p._id}`} className="flex items-center gap-4 px-5 py-3 transition hover:bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.coverImage} alt="" className="h-11 w-14 rounded-md bg-paper-2 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.title}</p>
                <p className="text-xs text-ink-500">{STATUS_LABEL[p.status]} · {p.city}</p>
              </div>
              {!p.published && <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-semibold text-ink-500">Draft</span>}
            </Link>
          ))}
        </Panel>

        <Panel title="Latest enquiries" href="/admin/enquiries">
          {enquiries.length === 0 && <p className="px-5 py-8 text-center text-sm text-ink-400">No enquiries yet.</p>}
          {enquiries.map((e) => (
            <div key={e._id} className="flex items-start gap-3 px-5 py-3">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${e.read ? "bg-ink/15" : "bg-brass"}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{e.name} <span className="font-normal text-ink-500">· {e.phone}</span></p>
                <p className="truncate text-xs text-ink-500">{e.project || "General enquiry"}{e.message ? ` · ${e.message}` : ""}</p>
              </div>
              <span className="shrink-0 text-xs text-ink-400">{new Date(e.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
            </div>
          ))}
        </Panel>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/pages/home", label: "Edit home page", Icon: FileText },
          { href: "/admin/projects", label: "Manage projects", Icon: FolderKanban },
          { href: "/admin/settings", label: "Contact details & socials", Icon: Settings },
        ].map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="group flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-5 text-sm font-semibold transition hover:border-ink/30">
            <Icon size={18} className="text-brass" /> {label}
            <ArrowRight size={16} className="ml-auto text-ink-300 transition group-hover:translate-x-1 group-hover:text-ink" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
        <h2 className="font-bold">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-brass hover:underline">
          View all <ArrowRight size={13} />
        </Link>
      </div>
      <div className="divide-y divide-ink/5">{children}</div>
    </section>
  );
}
