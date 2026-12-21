"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Globe,
  FileText,
  Plus,
  ExternalLink,
  Edit3,
  Trash2,
  CheckCircle2,
  Eye,
  Settings,
  Sparkles,
  Layers,
  ArrowRight,
  X,
  Video,
  ImageIcon,
} from "lucide-react";
import { Portal, PageHeading, Stat } from "@/components/Portal";
import {
  getStoredSettings,
  getStoredPages,
  saveStoredPages,
  saveStoredSettings,
  WebsiteSettings,
  WebsitePage,
  defaultSettings,
  defaultPages,
} from "@/lib/siteData";

export default function Dashboard() {
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [pages, setPages] = useState<WebsitePage[]>(defaultPages);
  const [modalOpen, setModalOpen] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setSettings(getStoredSettings());
    setPages(getStoredPages());
  }, []);

  function handleCreatePage(e: React.FormEvent) {
    e.preventDefault();
    if (!newPageTitle.trim()) return;

    const slug = newPageTitle
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const newPage: WebsitePage = {
      id: `page-${Date.now()}`,
      title: newPageTitle.trim(),
      slug: slug || `page-${Date.now()}`,
      status: "published",
      updatedAt: "Just now",
      sections: [
        {
          id: `hero-${Date.now()}`,
          type: "Hero",
          title: newPageTitle.trim(),
          text: `Welcome to the ${newPageTitle.trim()} page. Customize this section in the visual editor.`,
          buttonText: "Learn more",
          buttonUrl: "#",
          background: "#0c1222",
          color: "#ffffff",
          padding: 84,
          fontSize: 44,
          align: "center",
        },
        {
          id: `text-${Date.now()}`,
          type: "Text",
          title: "Page Overview",
          text: "Add images, videos, column features, or custom written content using the Element Properties panel.",
          background: "#ffffff",
          color: "#0f172a",
          padding: 64,
          fontSize: 30,
          align: "center",
        },
      ],
    };

    const updated = [...pages, newPage];
    setPages(updated);
    saveStoredPages(updated);
    setNewPageTitle("");
    setModalOpen(false);
    setNotice(`Page '${newPage.title}' created and added to the website.`);
    setTimeout(() => setNotice(""), 3500);
  }

  function handleDeletePage(slug: string) {
    if (slug === "home") {
      alert("The Home page cannot be deleted.");
      return;
    }
    if (confirm("Are you sure you want to remove this page from your website?")) {
      const updated = pages.filter((p) => p.slug !== slug);
      setPages(updated);
      saveStoredPages(updated);
      setNotice("Page removed from website.");
      setTimeout(() => setNotice(""), 3500);
    }
  }

  function handlePublishSite() {
    const updatedSettings: WebsiteSettings = {
      ...settings,
      isLive: true,
      lastPublished: "Just now",
    };
    const updatedPages = pages.map((p) => ({ ...p, status: "published" as const }));
    setSettings(updatedSettings);
    setPages(updatedPages);
    saveStoredSettings(updatedSettings);
    saveStoredPages(updatedPages);
    setNotice("All pages and website changes are published LIVE!");
    setTimeout(() => setNotice(""), 4500);
  }

  const totalMediaBlocks = (pages || []).reduce(
    (acc, p) => acc + (p.sections || []).filter((s) => s.type === "Image" || s.type === "Video").length,
    0
  );

  return (
    <Portal>
      <PageHeading
        eyebrow="Single Website Admin CMS"
        title={settings.title}
        description={settings.description}
        action={
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition"
            >
              <Plus size={16} /> Add new page
            </button>
            <Link
              href="/site"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs sm:text-sm font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
            >
              <Globe size={16} className="text-indigo-600" /> View Live Site
            </Link>
          </div>
        }
      />

      {notice && (
        <div className="mb-6 flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice("")}>✕</button>
        </div>
      )}

      {/* Website Control Banner */}
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-[#0c1222] to-[#172038] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Online
              </span>
              <span className="text-xs text-slate-400 font-medium">Published: {settings.lastPublished}</span>
            </div>

            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">{settings.title}</h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 font-normal">{settings.tagline}</p>
            <p className="mt-3 font-mono text-xs text-indigo-300">
              https://{settings.subdomain}.sitecraft.site
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/site"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs sm:text-sm font-bold text-slate-900 shadow-md hover:bg-slate-100 transition active:scale-95"
            >
              <ExternalLink size={15} /> Preview Live Website
            </Link>
            <button
              onClick={handlePublishSite}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition active:scale-95"
            >
              <Sparkles size={15} /> Publish All Changes Live
            </button>
          </div>
        </div>
      </section>

      {/* Website Stats Grid */}
      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total Pages"
          value={pages.length.toString()}
          change="Multi-page site"
          icon={<FileText size={20} />}
        />
        <Stat
          label="Published Pages"
          value={pages.filter((p) => p.status === "published").length.toString()}
          change="All live"
          icon={<Globe size={20} />}
        />
        <Stat
          label="Media Assets (Images & Videos)"
          value={totalMediaBlocks.toString()}
          change="Embedded media"
          icon={<ImageIcon size={20} />}
        />
        <Stat
          label="Website Identity"
          value={settings.title.split(" ")[0]}
          change="Active Domain"
          icon={<Settings size={20} />}
        />
      </div>

      {/* Pages Management Section */}
      <section className="mt-8 rounded-3xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 p-6 sm:p-7">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Website Pages</h2>
            <p className="mt-0.5 text-xs text-slate-400 font-medium">
              Manage pages for {settings.title}. Add, remove, edit text/media, and preview.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-600 hover:text-white transition"
          >
            <Plus size={15} /> Add new page
          </button>
        </div>

        {/* Pages Table */}
        <div className="divide-y divide-slate-100">
          {(pages || []).map((p) => {
            const imageCount = (p.sections || []).filter((s) => s.type === "Image").length;
            const videoCount = (p.sections || []).filter((s) => s.type === "Video").length;

            return (
              <div
                key={p.slug}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 hover:bg-slate-50/60 transition"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold shadow-2xs">
                    <FileText size={20} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <b className="truncate text-base font-bold text-slate-900">{p.title}</b>
                      {p.slug === "home" && (
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                          Main Page
                        </span>
                      )}
                    </div>
                    <span className="block truncate font-mono text-xs text-slate-400 mt-0.5">
                      /site/{p.slug}
                    </span>
                  </div>
                </div>

                {/* Media indicators & Status */}
                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-6 border-t border-slate-50 pt-3 sm:border-0 sm:pt-0">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    {imageCount > 0 && (
                      <span className="flex items-center gap-1 font-medium text-slate-500">
                        <ImageIcon size={13} /> {imageCount} {imageCount === 1 ? "image" : "images"}
                      </span>
                    )}
                    {videoCount > 0 && (
                      <span className="flex items-center gap-1 font-medium text-slate-500">
                        <Video size={13} /> {videoCount} {videoCount === 1 ? "video" : "videos"}
                      </span>
                    )}
                    <span>{p.sections?.length || 0} blocks</span>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-600/10">
                    Published
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/site/${p.slug}`}
                      target="_blank"
                      title="Open page preview"
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                    >
                      <Eye size={15} />
                    </Link>
                    <Link
                      href={`/editor?page=${p.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 transition"
                    >
                      <Edit3 size={13} /> Edit Page
                    </Link>
                    {p.slug !== "home" && (
                      <button
                        onClick={() => handleDeletePage(p.slug)}
                        title="Remove page"
                        className="rounded-xl border border-slate-200 p-2 text-rose-500 hover:bg-rose-50 hover:border-rose-200 transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add New Page Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Add New Page</h3>
                <p className="text-xs text-slate-400 mt-0.5">Create a new page for {settings.title}</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Page Title</label>
                <input
                  autoFocus
                  required
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="e.g. Portfolio, Pricing, Case Studies"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                />
              </div>

              <div className="mt-8 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition"
                >
                  Create & add page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Portal>
  );
}
