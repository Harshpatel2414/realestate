"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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

export default function PublicSiteSlug() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "home";

  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [pages, setPages] = useState<WebsitePage[]>(defaultPages);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = getStoredSettings();
    const p = getStoredPages();
    setSettings(s);
    setPages(p);

    const currentPage = p.find((page) => page.slug === slug) || p[0] || defaultPages[0];
    const generated = generatePageHtml(s, currentPage, p);
    setHtml(generated);
    setLoading(false);
  }, [slug]);

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col relative">
      {/* Floating Admin Quick Bar */}
      <div className="fixed bottom-5 right-5 z-50">
        <Link
          href={`/editor?page=${slug}`}
          className="flex items-center gap-2 rounded-full bg-slate-900/90 text-white px-4 py-2 text-xs font-bold shadow-2xl backdrop-blur-md hover:bg-indigo-600 transition"
        >
          <Edit3 size={14} /> Edit this page in Admin CMS
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center p-12 text-center">
          <div className="text-sm font-bold text-slate-500">Loading website…</div>
        </div>
      ) : (
        <iframe
          title={`${slug} — ${settings.title}`}
          srcDoc={html}
          sandbox="allow-scripts allow-same-origin allow-top-navigation allow-forms allow-popups"
          className="h-screen w-full border-0"
        />
      )}
    </main>
  );
}
