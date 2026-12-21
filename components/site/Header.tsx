"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import Logo from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export default function Header({ siteName, logoUrl, phone }: { siteName: string; logoUrl: string; phone: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const solid = scrolled || open;

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? "bg-white/90 py-3 text-ink shadow-[0_8px_30px_-18px_rgba(15,37,48,.35)] backdrop-blur-xl" : "py-4 text-white sm:py-6"
      }`}
    >
      <div className="wrap flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3" aria-label={`${siteName} home`}>
          <Logo siteName={siteName} logoUrl={logoUrl} />
          <span className="font-display text-xl tracking-tight sm:text-2xl">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-10 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`group relative text-[13px] font-semibold uppercase tracking-[0.18em] transition ${
                isActive(n.href) ? "" : "opacity-75 hover:opacity-100"
              }`}
            >
              {n.label}
              <span
                className={`absolute -bottom-1.5 left-0 h-0.5 rounded-full bg-coral-light transition-all duration-300 ${
                  isActive(n.href) ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="hidden items-center gap-2 text-sm font-semibold xl:flex">
              <Phone size={15} className={solid ? "text-brass" : "text-brass-light"} /> {phone}
            </a>
          )}
          <Link href="/contact" className={`hidden sm:inline-flex ${solid ? "btn-brass" : "btn-light"} !px-6 !py-3`}>
            Enquire now
          </Link>
          <button
            onClick={() => setOpen((o) => !o)}
            className={`grid h-10 w-10 place-items-center rounded-full border transition sm:h-11 sm:w-11 lg:hidden ${
              solid ? "border-brass/30 bg-paper-2 text-brass-dark" : "border-white/40 bg-white/10 backdrop-blur-md"
            }`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>

    {/* Mobile menu: a sibling of <header>, because the header's backdrop blur would otherwise
        become this fixed panel's containing block and collapse it to the header's height. */}
    <div
      className={`fixed inset-x-0 bottom-0 top-[64px] z-40 overflow-y-auto bg-white transition-all duration-500 sm:top-[68px] lg:hidden ${
        open ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
        <nav className="wrap flex flex-col pt-8">
          {NAV.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              style={{ transitionDelay: open ? `${i * 60}ms` : "0ms" }}
              className={`flex items-center justify-between border-b border-ink/10 py-4 font-display text-3xl transition-all duration-500 sm:py-5 sm:text-4xl ${
                open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              } ${isActive(n.href) ? "text-brass" : "text-ink hover:text-coral"}`}
            >
              {n.label}
              <ArrowRight size={20} className={isActive(n.href) ? "text-brass" : "text-ink-300"} />
            </Link>
          ))}
          <Link href="/contact" className="btn-brass mt-8">Enquire now</Link>
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="btn-outline mt-3">
              <Phone size={15} /> Call {phone}
            </a>
          )}
        </nav>
      </div>
    </>
  );
}
