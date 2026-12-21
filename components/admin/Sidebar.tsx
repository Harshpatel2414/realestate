"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, FileText, FolderKanban, Inbox, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { logout } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", Icon: FolderKanban },
  { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox, badge: true },
];
const PAGES = [
  { href: "/admin/pages/home", label: "Home" },
  { href: "/admin/pages/about", label: "About" },
  { href: "/admin/pages/projects", label: "Projects page" },
  { href: "/admin/pages/contact", label: "Contact" },
];

export default function Sidebar({ siteName, unread, email }: { siteName: string; unread: number; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const link = (href: string) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
      active(href) ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
    }`;

  const body = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <p className="font-display text-2xl text-white">{siteName}</p>
        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brass-light">Admin</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" onClick={() => setOpen(false)}>
        {NAV.map(({ href, label, Icon, badge }) => (
          <Link key={href} href={href} className={link(href)}>
            <Icon size={18} strokeWidth={1.7} /> {label}
            {badge && unread > 0 && <span className="ml-auto rounded-full bg-brass px-2 py-0.5 text-[11px] text-white">{unread}</span>}
          </Link>
        ))}
        <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">Pages</p>
        {PAGES.map(({ href, label }) => (
          <Link key={href} href={href} className={link(href)}>
            <FileText size={18} strokeWidth={1.7} /> {label}
          </Link>
        ))}
        <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">Site</p>
        <Link href="/admin/settings" className={link("/admin/settings")}>
          <Settings size={18} strokeWidth={1.7} /> Settings
        </Link>
        <a href="/" target="_blank" rel="noreferrer" className={link("/__live")}>
          <ExternalLink size={18} strokeWidth={1.7} /> View live site
        </a>
      </nav>
      <div className="border-t border-white/10 p-3">
        <p className="truncate px-3 pb-2 text-xs text-white/40">{email}</p>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/60 transition hover:bg-white/5 hover:text-white">
            <LogOut size={18} strokeWidth={1.7} /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-ink px-5 py-3 lg:hidden">
        <p className="font-display text-xl text-white">{siteName}</p>
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-white" aria-label="Open menu"><Menu size={20} /></button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-ink lg:block">{body}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-2 text-white/70" aria-label="Close menu"><X size={20} /></button>
            {body}
          </aside>
        </div>
      )}
    </>
  );
}
