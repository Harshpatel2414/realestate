import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Quote } from "lucide-react";
import HeroSlider from "@/components/site/HeroSlider";
import ProjectCard from "@/components/site/ProjectCard";
import SectionHeading from "@/components/site/SectionHeading";
import CtaBand from "@/components/site/CtaBand";
import Img from "@/components/site/Img";
import Logo from "@/components/site/Logo";
import { Icon } from "@/lib/icons";
import { getContent, getProjects, getSettings } from "@/lib/data";
import { PROJECT_STATUSES } from "@/lib/types";

export default async function HomePage() {
  const [home, projectsPage, all, settings] = await Promise.all([getContent("home"), getContent("projects"), getProjects(), getSettings()]);
  const { hero, stats, intro, featured, why, testimonials } = home;
  const featuredProjects = all.filter((p) => p.featured).slice(0, 6);
  const stages = PROJECT_STATUSES.map((s) => {
    const items = all.filter((p) => p.status === s);
    return { status: s, title: projectsPage.sections[s].title, count: items.length, image: items[0]?.coverImage ?? "" };
  });

  return (
    <>
      {/* Hero: slideshow with the logo centred and the buttons at the bottom; no visible copy. */}
      <section className="hero-intro relative flex min-h-[86svh] flex-col overflow-hidden bg-ink text-white lg:min-h-[100svh]">
        <HeroSlider images={hero.images} />
        <div className="absolute inset-0 bg-ink/35" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/80 to-transparent" />
        {/* The headline stays in the page for search engines and screen readers. */}
        <h1 className="sr-only">{hero.title || settings.siteName}</h1>
        <div className="relative flex flex-1 animate-fade-up flex-col items-center justify-center gap-5 pt-24">
          <Logo siteName={settings.siteName} logoUrl={settings.logoUrl} size="lg" />
          {!settings.logoUrl && (
            <p className="font-display text-4xl tracking-tight sm:text-6xl">{settings.siteName}</p>
          )}
        </div>
        <div className="wrap relative flex animate-fade-up flex-wrap justify-center gap-3 pb-24 [--ad:.2s] sm:gap-4 sm:pb-32">
          {hero.primaryLabel && (
            <Link href={hero.primaryLink || "/projects"} className="btn-brass">
              {hero.primaryLabel} <ArrowRight size={16} />
            </Link>
          )}
          {hero.secondaryLabel && (
            <Link href={hero.secondaryLink || "/contact"} className="btn-ghost-light">{hero.secondaryLabel}</Link>
          )}
        </div>
      </section>

      {/* Stats: a floating card over the hero edge */}
      {stats.length > 0 && (
        <div className="wrap relative z-10 -mt-12 sm:-mt-16">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-ink/10 shadow-[0_30px_80px_-40px_rgba(21,24,27,.45)] sm:rounded-[1.75rem] lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label + i} className="bg-white px-5 py-5 sm:px-10 sm:py-9">
                <p className="text-gradient font-display text-[1.9rem] leading-none sm:text-5xl">{s.value}</p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500 sm:text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Intro */}
      {intro.title && (
        <section className="wrap grid items-center gap-10 sec sm:gap-14 lg:grid-cols-2 lg:gap-24">
          <div data-reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:rounded-[2rem] lg:aspect-[4/5]">
              <Img src={intro.image} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-4 hidden rounded-3xl bg-gradient-to-br from-brass to-brass-dark px-8 py-7 text-white shadow-2xl sm:block lg:-right-10">
              <p className="font-display text-5xl">{stats[0]?.value}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">{stats[0]?.label}</p>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow={intro.eyebrow} title={intro.title} />
            <div data-reveal className="lead rich mt-6">
              {intro.text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            {intro.points.length > 0 && (
              <ul data-reveal className="mt-7 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4">
                {intro.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-3 text-[15px] font-medium sm:text-base">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brass/10 text-brass">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>
            )}
            <Link data-reveal href="/about" className="btn-outline mt-8 sm:mt-10">
              Our story <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Featured projects */}
      {featuredProjects.length > 0 && (
        <section className="bg-paper-2 sec">
          <div className="wrap">
            <div className="flex items-end justify-between gap-8">
              <SectionHeading eyebrow={featured.eyebrow} title={featured.title} text={featured.text} />
              <Link href="/projects" className="btn-outline hidden shrink-0 sm:inline-flex">
                All projects <ArrowRight size={16} />
              </Link>
            </div>
            <div className="rail mt-10 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((p, i) => (
                <ProjectCard key={p._id} project={p} delay={(i % 3) * 100} />
              ))}
            </div>
            <Link href="/projects" className="btn-outline mt-8 w-full sm:hidden">
              All projects <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Explore by stage */}
      <section className="wrap sec">
        <SectionHeading eyebrow="Explore by stage" title="From first sketch to handed-over keys" align="center" />
        <div className="mt-10 grid gap-4 sm:mt-14 lg:grid-cols-3 lg:gap-6">
          {stages.map((s, i) => (
            <Link
              key={s.status}
              href={`/projects#${s.status}`}
              data-reveal
              style={{ ["--d" as string]: `${i * 100}ms` }}
              className="group relative flex aspect-[2/1] flex-col justify-end overflow-hidden rounded-3xl bg-ink p-5 text-white sm:aspect-[5/2] sm:p-8 lg:aspect-[3/4] lg:rounded-[1.75rem]"
            >
              <Img src={s.image} alt="" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover opacity-60 transition duration-[1.2s] group-hover:scale-105 group-hover:opacity-50" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <div className="relative">
                <p className="font-display text-5xl text-brass-light lg:text-7xl">{String(s.count).padStart(2, "0")}</p>
                <div className="mt-2 flex items-center justify-between border-t border-white/25 pt-3 lg:mt-3 lg:pt-4">
                  <span className="font-display text-2xl lg:text-3xl">{s.title}</span>
                  <span className="grid h-10 w-10 lg:h-11 lg:w-11 place-items-center rounded-full border border-white/40 transition duration-500 group-hover:rotate-45 group-hover:border-coral group-hover:bg-coral">
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why us */}
      {why.items.length > 0 && (
        <section className="sec bg-paper-2">
          <div className="wrap">
            <SectionHeading eyebrow={why.eyebrow} title={why.title} />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-5 lg:grid-cols-4">
              {why.items.map((it, i) => (
                <div key={it.title + i} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }} className="group rounded-2xl border border-ink/5 bg-white p-5 transition duration-500 hover:-translate-y-1 hover:border-brass/30 hover:shadow-[0_24px_50px_-30px_rgba(15,37,48,.45)] sm:rounded-3xl sm:p-10">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brass/10 text-brass transition duration-500 group-hover:bg-coral group-hover:text-white sm:h-14 sm:w-14 sm:rounded-2xl">
                    <Icon name={it.icon} size={20} />
                  </span>
                  <h3 className="mt-5 font-display text-lg leading-snug sm:mt-8 sm:text-2xl">{it.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-500 sm:mt-3 sm:text-base">{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.items.length > 0 && (
        <section className="wrap sec">
          <SectionHeading eyebrow={testimonials.eyebrow} title={testimonials.title} align="center" />
          <div className="rail mt-10 sm:mt-16 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {testimonials.items.map((t, i) => (
              <figure
                key={t.name + i}
                data-reveal
                style={{ ["--d" as string]: `${i * 100}ms` }}
                className="flex flex-col rounded-3xl border border-ink/10 bg-white p-6 transition duration-500 hover:border-brass/30 hover:shadow-[0_24px_50px_-30px_rgba(15,37,48,.45)] sm:rounded-[1.75rem] sm:p-10"
              >
                <Quote size={28} className="text-coral" strokeWidth={1.3} />
                <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed sm:mt-6 sm:text-xl">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-4 border-t border-ink/10 pt-5 sm:mt-8 sm:pt-6">
                  <div className="relative h-12 w-12 overflow-hidden rounded-full">
                    <Img src={t.image} alt={t.name} fill sizes="48px" className="object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-ink-500">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <CtaBand cta={home.cta} />
    </>
  );
}
