import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import CtaBand from "@/components/site/CtaBand";
import Img from "@/components/site/Img";
import { Icon } from "@/lib/icons";
import { getContent } from "@/lib/data";

export const metadata: Metadata = { title: "About us" };

export default async function AboutPage() {
  const [a, home] = await Promise.all([getContent("about"), getContent("home")]);

  return (
    <>
      <PageHero title={a.hero.title} subtitle={a.hero.subtitle} image={a.hero.image} crumb="About" />

      {/* Story */}
      {a.story.title && (
        <section className="wrap grid gap-10 sec sm:gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow={a.story.eyebrow} title={a.story.title} />
            <div data-reveal className="lead rich mt-8">
              {a.story.text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <div data-reveal className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:rounded-[2rem] lg:col-span-6 lg:aspect-[4/5]">
            <Img src={a.story.image} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
        </section>
      )}

      {/* Mission & vision */}
      {(a.mission.text || a.vision.text) && (
        <section className="wrap grid gap-4 pb-14 sm:gap-6 sm:pb-24 lg:pb-32 md:grid-cols-2">
          {[a.mission, a.vision].map((m, i) => (
            <div
              key={m.title}
              data-reveal
              style={{ ["--d" as string]: `${i * 100}ms` }}
              className={`rounded-3xl p-7 text-white transition duration-500 hover:-translate-y-1 sm:rounded-[1.75rem] sm:p-14 ${i ? "bg-gradient-to-br from-coral to-coral-dark" : "bg-gradient-to-br from-brass to-brass-dark"}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">0{i + 1}</p>
              <h3 className="mt-4 font-display text-3xl sm:mt-6 sm:text-4xl">{m.title}</h3>
              <p className="mt-3 leading-relaxed text-white/85 sm:mt-5 sm:text-lg">{m.text}</p>
            </div>
          ))}
        </section>
      )}

      {/* Values */}
      {a.values.items.length > 0 && (
        <section className="bg-white sec">
          <div className="wrap">
            <SectionHeading eyebrow={a.values.eyebrow} title={a.values.title} align="center" />
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:mt-16 sm:gap-10 lg:grid-cols-4">
              {a.values.items.map((v, i) => (
                <div key={v.title + i} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }} className="group text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brass/10 text-brass transition duration-500 group-hover:bg-coral group-hover:text-white sm:h-16 sm:w-16">
                    <Icon name={v.icon} size={22} />
                  </span>
                  <h3 className="mt-4 font-display text-lg sm:mt-6 sm:text-2xl">{v.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-500 sm:mt-3 sm:text-base">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Milestones */}
      {a.milestones.items.length > 0 && (
        <section className="wrap sec">
          <SectionHeading eyebrow={a.milestones.eyebrow} title={a.milestones.title} />
          <ol className="relative mt-10 border-l border-ink/15 pl-7 sm:mt-16 sm:pl-12">
            {a.milestones.items.map((m, i) => (
              <li key={m.year + i} data-reveal className="relative pb-10 last:pb-0 sm:pb-14">
                <span className="absolute -left-[calc(1.75rem+5px)] top-3 h-[9px] w-[9px] rounded-full bg-coral ring-8 ring-paper sm:-left-[calc(3rem+5px)]" />
                <div className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:gap-10">
                  <p className="text-gradient font-display text-3xl sm:text-4xl">{m.year}</p>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl">{m.title}</h3>
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-500 sm:text-base">{m.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Leadership */}
      {a.team.items.length > 0 && (
        <section className="bg-paper-2 sec">
          <div className="wrap">
            <SectionHeading eyebrow={a.team.eyebrow} title={a.team.title} />
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-14 sm:gap-8 lg:grid-cols-4">
              {a.team.items.map((t, i) => (
                <div key={t.name + i} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-3 sm:rounded-[1.5rem]">
                    <Img src={t.image} alt={t.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                  </div>
                  <h3 className="mt-3 font-display text-lg leading-snug sm:mt-5 sm:text-2xl">{t.name}</h3>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-brass sm:text-sm">{t.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand cta={home.cta} />
    </>
  );
}
