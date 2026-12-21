"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  FileText,
  Blocks,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
  Layers,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Plus,
} from "lucide-react";
import { getStoredSettings, WebsiteSettings, defaultSettings } from "@/lib/siteData";

export function Portal({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm font-semibold text-slate-500">
          Loading admin portal...
        </div>
      }
    >
      <PortalInternal>{children}</PortalInternal>
    </Suspense>
  );
}

function PortalInternal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();

  const [mobile, setMobile] = useState(false);
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);

  useEffect(() => {
    setSettings(getStoredSettings());
  }, []);

  useEffect(() => {
    setMobile(false);
  }, [path]);

  const navLinks = [
    { href: "/dashboard", label: "Website Overview", icon: LayoutDashboard },
    { href: "/dashboard/pages", label: "Manage Pages", icon: FileText },
    { href: "/editor", label: "Visual Page Editor", icon: Blocks },
    { href: "/dashboard/settings", label: "Website Settings", icon: Settings },
  ];

  function handleSignOut() {
    localStorage.removeItem("sitecraft-name");
    localStorage.removeItem("sitecraft-role");
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-indigo-600 selection:text-white">
      {/* Mobile Drawer Overlay */}
      {mobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setMobile(false)}
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200/80 bg-white shadow-xl lg:shadow-none transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Layers size={21} />
            </span>
            <div className="min-w-0">
              <b className="block text-base font-extrabold tracking-tight text-slate-900 truncate max-w-[150px]">
                {settings.title}
              </b>
              <span className="inline-block text-[9px] font-bold tracking-widest text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded-md -mt-0.5">
                SINGLE SITE ADMIN
              </span>
            </div>
          </Link>
          <button
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            onClick={() => setMobile(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Live Site Status Pill Card */}
        <div className="px-5 pt-6">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Website Status</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-600/10">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Online
              </span>
            </div>
            <p className="mt-2 text-xs font-mono text-slate-600 truncate">{settings.subdomain}.sitecraft.site</p>
            <Link
              href="/site"
              target="_blank"
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200/90 py-1.5 text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition shadow-2xs"
            >
              <ExternalLink size={13} /> View Live Website
            </Link>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">
            Admin Management
          </p>
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = path === href || (href === "/dashboard/pages" && path === "/dashboard/sites");

            return (
              <Link
                key={href}
                href={href}
                className={`group flex items-center gap-3 px-3.5 py-3 text-[13px] font-semibold transition-all ${
                  isActive
                    ? "bg-indigo-50/90 text-indigo-700 font-bold border-l-4 border-indigo-600 rounded-r-xl rounded-l-md shadow-2xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl"
                }`}
              >
                <Icon
                  size={18}
                  className={`transition ${
                    isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-700"
                  }`}
                />
                <span className="flex-1">{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="border-t border-slate-100 p-4 space-y-1.5">
          <Link
            href="/site"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
          >
            <ExternalLink size={16} className="text-slate-400" />
            Open live site preview
          </Link>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-[270px]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              onClick={() => setMobile(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Single Website Administrator
              </p>
              <p className="text-base font-extrabold tracking-tight text-slate-900">
                {path === "/editor"
                  ? "Visual Page Editor"
                  : path === "/dashboard/pages" || path === "/dashboard/sites"
                  ? "Page Management"
                  : path === "/dashboard/settings"
                  ? "Website Identity & Settings"
                  : `${settings.title} Overview`}
              </p>
            </div>
          </div>

          {/* Quick Action Tools */}
          <div className="flex items-center gap-3">
            <Link
              href="/site"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              <Globe size={15} className="text-indigo-600" />
              View Live Website
            </Link>
            <Link
              href="/editor"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition"
            >
              <Blocks size={15} />
              Open Builder
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto max-w-[1500px] p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 font-normal">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Stat({
  label,
  value,
  change,
  icon,
}: {
  label: string;
  value: string;
  change: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-card-hover transition-all duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs sm:text-sm font-semibold text-slate-500">{label}</span>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 shadow-2xs">
          {icon}
        </span>
      </div>
      <div className="mt-5 flex items-baseline justify-between">
        <b className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">{value}</b>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
          {change}
        </span>
      </div>
    </div>
  );
}
