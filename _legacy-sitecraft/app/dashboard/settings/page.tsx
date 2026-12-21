"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Portal, PageHeading } from "@/components/Portal";
import { Save, Globe, Shield, CheckCircle, ExternalLink, Sparkles } from "lucide-react";
import {
  getStoredSettings,
  saveStoredSettings,
  WebsiteSettings,
  defaultSettings,
} from "@/lib/siteData";

export default function Settings() {
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [title, setTitle] = useState(defaultSettings.title);
  const [tagline, setTagline] = useState(defaultSettings.tagline);
  const [description, setDescription] = useState(defaultSettings.description);
  const [subdomain, setSubdomain] = useState(defaultSettings.subdomain);
  const [isLive, setIsLive] = useState(defaultSettings.isLive);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    const s = getStoredSettings();
    setSettings(s);
    setTitle(s.title);
    setTagline(s.tagline);
    setDescription(s.description);
    setSubdomain(s.subdomain);
    setIsLive(s.isLive);
  }, []);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const updated: WebsiteSettings = {
      ...settings,
      title: title.trim() || "My Website",
      tagline: tagline.trim(),
      description: description.trim(),
      subdomain: subdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, "") || "my-website",
      isLive,
      lastPublished: "Just now",
    };
    setSettings(updated);
    saveStoredSettings(updated);
    setSavedNotice("Website settings updated successfully! Changes reflect on your live website.");
    setTimeout(() => setSavedNotice(""), 4500);
  }

  return (
    <Portal>
      <PageHeading
        eyebrow="Identity & Settings"
        title="Website Settings"
        description="Configure your website title, meta description, subdomain, and live publishing controls."
      />

      {savedNotice && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 animate-in fade-in">
          <CheckCircle size={17} className="text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="max-w-3xl">
        <section className="rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-9 shadow-sm">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Website Identity</h2>
                <p className="mt-0.5 text-xs text-slate-400 font-medium">
                  This title appears across the header, browser tabs, and search engine results.
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                Single Website
              </span>
            </div>

            {/* Website Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700">Website Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Apex Design Studio"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">
                Changing this title updates the public navigation bar and live document title.
              </p>
            </div>

            {/* Tagline */}
            <div>
              <label className="block text-xs font-bold text-slate-700">Website Tagline</label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. Creative Strategy & Digital Products"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700">Meta Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of your website for search engines and social shares"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
              />
            </div>

            {/* Subdomain */}
            <div>
              <label className="block text-xs font-bold text-slate-700">Website Subdomain</label>
              <div className="mt-2 flex items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition">
                <input
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  className="w-full bg-transparent font-semibold outline-none text-slate-800 font-mono text-sm"
                />
                <span className="text-xs font-mono text-slate-400 whitespace-nowrap">.sitecraft.site</span>
              </div>
            </div>

            {/* Live Status Toggle */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-5 bg-slate-50/50">
              <div>
                <b className="block text-xs font-bold text-slate-800">Publish Website Live</b>
                <span className="text-[11px] text-slate-400 font-medium">
                  When enabled, your website is accessible live to all visitors.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsLive(!isLive)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isLive ? "bg-indigo-600" : "bg-slate-200"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isLive ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition"
              >
                <Save size={15} /> Save Website Settings
              </button>
              <Link
                href="/site"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                <ExternalLink size={14} /> Open Live Website
              </Link>
            </div>
          </form>
        </section>
      </div>
    </Portal>
  );
}
