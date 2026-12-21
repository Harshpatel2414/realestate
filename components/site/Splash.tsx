"use client";

import { usePathname } from "next/navigation";
import Logo from "./Logo";

const PAGE_NAMES: Record<string, string> = { "/": "Home", "/about": "About", "/projects": "Projects", "/contact": "Contact" };

/** Name shown on the splash: fixed page names, or the project's title on a project page. */
function pageName(pathname: string, projectTitles: Record<string, string>) {
  if (PAGE_NAMES[pathname]) return PAGE_NAMES[pathname];
  const slug = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  if (slug) return projectTitles[slug] ?? "Project";
  return "Page not found";
}

/**
 * Full-screen intro with the logo and the current page name. It plays on first load and again on
 * every page change (re-keyed by pathname). Timing is pure CSS in globals.css (.splash*).
 */
export default function Splash({ siteName, logoUrl, projectTitles }: {
  siteName: string; logoUrl: string; projectTitles: Record<string, string>;
}) {
  const pathname = usePathname();
  return (
    <div key={pathname} aria-hidden className="splash fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-br from-white via-paper to-paper-2 px-6 text-center text-ink">
      <div className="splash-logo text-brass">
        <Logo siteName={siteName} logoUrl={logoUrl} size="lg" />
      </div>
      <p className="splash-site mt-6 text-[11px] font-semibold uppercase tracking-[0.4em] text-ink-400">{siteName}</p>
      <div className="mt-3 overflow-hidden pb-2">
        <p className="splash-name h-display text-4xl sm:text-6xl lg:text-7xl">{pageName(pathname, projectTitles)}</p>
      </div>
      <span className="splash-bar mt-8 block h-0.5 w-40 origin-left rounded-full bg-gradient-to-r from-brass to-coral sm:w-56" />
    </div>
  );
}
