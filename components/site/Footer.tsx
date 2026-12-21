import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export default function Footer({ settings }: { settings: SiteSettings }) {
  const s = settings;
  const socials = [
    { url: s.socials.facebook, Icon: Facebook, label: "Facebook" },
    { url: s.socials.instagram, Icon: Instagram, label: "Instagram" },
    { url: s.socials.linkedin, Icon: Linkedin, label: "LinkedIn" },
    { url: s.socials.youtube, Icon: Youtube, label: "YouTube" },
    { url: s.socials.x, Icon: Twitter, label: "X" },
  ].filter((x) => x.url);

  return (
    <footer className="border-t border-ink/10 bg-white text-ink-500">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 text-sm sm:py-20 sm:text-base md:gap-14 lg:grid-cols-12">
        <div className="col-span-2 md:col-span-1 lg:col-span-5">
          <p className="font-display text-3xl text-ink">{s.siteName}</p>
          {s.tagline && <p className="mt-2 text-sm uppercase tracking-[0.2em] text-brass">{s.tagline}</p>}
          {s.footerAbout && <p className="mt-6 max-w-md leading-relaxed">{s.footerAbout}</p>}
          {socials.length > 0 && (
            <div className="mt-8 flex gap-3">
              {socials.map(({ url, Icon, label }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-paper text-brass transition hover:-translate-y-0.5 hover:border-coral hover:bg-coral hover:text-white"
                >
                  <Icon size={17} strokeWidth={1.6} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-2 sm:col-span-1 lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink">Explore</p>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:mt-6 sm:grid-cols-1">
            {[
              ["/", "Home"],
              ["/about", "About us"],
              ["/projects#ongoing", "Ongoing projects"],
              ["/projects#upcoming", "Upcoming projects"],
              ["/projects#completed", "Completed projects"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-coral">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1 lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink">Get in touch</p>
          <ul className="mt-5 space-y-4 sm:mt-6">
            {s.address && (
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-brass" />{s.address}</li>
            )}
            {s.phone && (
              <li className="flex gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-brass" />
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-coral">{s.phone}</a>
              </li>
            )}
            {s.email && (
              <li className="flex gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-brass" />
                <a href={`mailto:${s.email}`} className="hover:text-coral">{s.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-ink/10 bg-paper">
        <div className="wrap flex flex-col gap-2 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {s.siteName}. All rights reserved.</p>
          <p className="text-ink-400">Images are for representation only. Specifications subject to change.</p>
        </div>
      </div>
    </footer>
  );
}
