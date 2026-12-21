import Link from "next/link";
import Img from "./Img";

export default function PageHero({ title, subtitle, image, crumb }: { title: string; subtitle?: string; image: string; crumb: string }) {
  return (
    <section className="hero-intro relative flex min-h-[44svh] items-end sm:min-h-[52vh] lg:min-h-[60vh] overflow-hidden bg-ink text-white">
      <Img src={image} alt="" fill priority sizes="100vw" className="animate-ken-burns object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
      <div className="wrap relative pb-10 pt-32 sm:pb-16 sm:pt-40 lg:pb-20">
        <nav className="animate-fade-up text-[11px] font-semibold sm:text-xs uppercase tracking-[0.22em] text-white/60">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="mx-3 text-brass-light">/</span>
          <span className="text-white">{crumb}</span>
        </nav>
        <h1 className="h-display mt-4 max-w-4xl animate-fade-up text-[2.35rem] [--ad:.1s] sm:mt-6 sm:text-6xl lg:text-7xl">{title}</h1>
        {subtitle && (
          <p className="mt-6 hidden max-w-xl animate-fade-up leading-relaxed text-white/75 [--ad:.2s] sm:block lg:text-lg">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
