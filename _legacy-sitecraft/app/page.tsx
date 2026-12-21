"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Globe,
  Layers,
  FileText,
  Edit3,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Zap,
  CheckCircle2,
} from "lucide-react";
import {
  getStoredSettings,
  getStoredPages,
  WebsiteSettings,
  WebsitePage,
  defaultSettings,
  defaultPages,
} from "@/lib/siteData";

export default function Home() {
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [pages, setPages] = useState<WebsitePage[]>(defaultPages);

  useEffect(() => {
    setSettings(getStoredSettings());
    setPages(getStoredPages());
  }, []);

  return (
    <main className="min-h-screen bg-[#fafbfe] text-slate-900 selection:bg-indigo-600 selection:text-white">
      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Layers size={21} />
            </span>
            <div>
              <span className="block text-xl font-extrabold tracking-tight text-slate-900">{settings.title}</span>
              <span className="text-[10px] font-bold tracking-widest text-indigo-600 uppercase block -mt-1">
                Admin & Live Site Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/site"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <Globe size={15} className="text-indigo-600" />
              View Live Website
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 active:scale-95 transition"
            >
              Manage in Admin CMS
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0c1222] px-4 py-20 sm:px-6 sm:py-28 lg:py-32 text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-[400px] w-[400px] rounded-full bg-purple-600/15 blur-[120px]" />

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 backdrop-blur-md shadow-xs">
            <Sparkles size={14} className="text-amber-300" />
            <span>Single Website Management CMS</span>
          </div>

          <h1 className="mt-7 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
            {settings.title}
          </h1>

          <p className="mt-5 text-base sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto">
            {settings.tagline}
          </p>

          <p className="mt-2 font-mono text-xs sm:text-sm text-indigo-300">
            https://{settings.subdomain}.sitecraft.site
          </p>

          {/* Action Button Row */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/site"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm sm:text-base font-bold text-slate-900 shadow-xl hover:bg-slate-100 active:scale-95 transition"
            >
              <Globe size={18} className="text-indigo-600" />
              Open Live Public Website
              <ExternalLink size={15} className="text-slate-400" />
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-7 py-4 text-sm sm:text-base font-bold text-white shadow-xl shadow-indigo-600/30 hover:bg-indigo-500 active:scale-95 transition"
            >
              <Edit3 size={18} />
              Admin: Edit Content & Pages
            </Link>
          </div>
        </div>
      </section>

      {/* Pages Overview Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-600">
              Multi-Page Architecture
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Website Pages ({pages.length})
            </h2>
          </div>

          <Link
            href="/dashboard/pages"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
          >
            Manage & Add Pages in Admin CMS →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(pages || []).map((p) => (
            <div
              key={p.slug}
              className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-card-hover hover:border-slate-300 transition-all"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold mb-4">
                <FileText size={22} />
              </span>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">{p.title}</h3>
              <p className="font-mono text-xs text-slate-400 mt-1">/site/{p.slug}</p>
              <p className="text-xs text-slate-500 mt-3">{p.sections?.length || 0} content blocks</p>

              <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                <Link
                  href={`/editor?page=${p.slug}`}
                  className="flex-1 rounded-xl bg-indigo-50 py-2 text-center text-xs font-bold text-indigo-700 hover:bg-indigo-600 hover:text-white transition"
                >
                  Edit page
                </Link>
                <Link
                  href={`/site/${p.slug}`}
                  target="_blank"
                  className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 transition"
                  title="View live page"
                >
                  <ExternalLink size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white px-4 py-8 text-center text-xs text-slate-400">
        <p>© 2026 {settings.title}. All content managed via Single Site Admin CMS.</p>
      </footer>
    </main>
  );
}
