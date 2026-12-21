"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getStoredSettings,
  getStoredPages,
  WebsiteSettings,
  WebsitePage,
  defaultSettings,
  defaultPages,
  generatePageHtml,
} from "@/lib/siteData";
import { Edit3 } from "lucide-react";

export default function PublicSiteHome() {
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [pages, setPages] = useState<WebsitePage[]>(defaultPages);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = getStoredSettings();
    const p = getStoredPages();
    setSettings(s);
    setPages(p);

    const homePage = p.find((page) => page.slug === "home") || p[0] || defaultPages[0];
    const generated = generatePageHtml(s, homePage, p);
    setHtml(generated);
    setLoading(false);
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col relative">
      {/* Floating Admin Quick Bar */}
      <div className="fixed bottom-5 right-5 z-50">
        <Link
          href="/editor?page=home"
          className="flex items-center gap-2 rounded-full bg-slate-900/90 text-white px-4 py-2 text-xs font-bold shadow-2xl backdrop-blur-md hover:bg-indigo-600 transition"
        >
          <Edit3 size={14} /> Edit in Admin CMS
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center p-12 text-center">
          <div className="text-sm font-bold text-slate-500">Loading website…</div>
        </div>
      ) : (
        <iframe
          title={settings.title}
          srcDoc={html}
          sandbox="allow-scripts allow-same-origin allow-top-navigation allow-forms allow-popups"
          className="h-screen w-full border-0"
        />
      )}
    </main>
  );
}

