import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import EnquiryForm from "@/components/site/EnquiryForm";
import { getContent, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Contact us" };

export default async function ContactPage() {
  const [c, s] = await Promise.all([getContent("contact"), getSettings()]);
  const tel = (p: string) => `tel:${p.replace(/\s/g, "")}`;
  const cards = [
    s.phone && { Icon: Phone, label: "Call us", value: s.phone, href: tel(s.phone) },
    s.email && { Icon: Mail, label: "Email us", value: s.email, href: `mailto:${s.email}` },
    s.address && { Icon: MapPin, label: "Visit us", value: s.address },
    s.officeHours && { Icon: Clock, label: "Office hours", value: s.officeHours },
  ].filter(Boolean) as { Icon: typeof Phone; label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero title={c.hero.title} subtitle={c.hero.subtitle} image={c.hero.image} crumb="Contact" />

      <section className="wrap grid gap-10 sec sm:gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <div data-reveal>
            <p className="eyebrow">Get in touch</p>
            <h2 className="h-section mt-5">{c.intro.title}</h2>
            {c.intro.text && <p className="lead mt-5">{c.intro.text}</p>}
          </div>

          <div className="mt-8 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4">
            {cards.map(({ Icon, label, value, href }, i) => {
              const inner = (
                <>
                  <span className="row-span-2 grid h-11 w-11 place-items-center rounded-full bg-brass/10 text-brass transition group-hover:bg-coral group-hover:text-white sm:h-12 sm:w-12">
                    <Icon size={19} strokeWidth={1.6} />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-400 sm:mt-5 sm:text-xs">{label}</p>
                  <p className="mt-1 text-[15px] font-medium leading-relaxed sm:mt-2 sm:text-base">{value}</p>
                </>
              );
              // Phones: icon beside the text; tablets up: icon above.
              const cls = "group grid grid-cols-[auto_1fr] items-center gap-x-4 rounded-2xl border border-ink/10 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-brass/30 hover:shadow-[0_20px_40px_-28px_rgba(15,37,48,.5)] sm:block sm:rounded-3xl sm:p-7";
              return href ? (
                <a key={label} href={href} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className={cls}>{inner}</a>
              ) : (
                <div key={label} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className={cls}>{inner}</div>
              );
            })}
          </div>

          {c.offices.length > 0 && (
            <div data-reveal className="mt-10 sm:mt-12">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-400">Our offices</p>
              <div className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
                {c.offices.map((o) => (
                  <div key={o.name} className="grid gap-1.5 py-5 text-[15px] sm:grid-cols-[10rem_1fr] sm:gap-2 sm:py-6 sm:text-base">
                    <p className="font-display text-xl sm:text-2xl">{o.name}</p>
                    <div className="text-ink-500">
                      <p>{o.address}</p>
                      <p className="mt-1">
                        {o.phone && <a href={tel(o.phone)} className="hover:text-ink">{o.phone}</a>}
                        {o.phone && o.email && <span className="mx-2">·</span>}
                        {o.email && <a href={`mailto:${o.email}`} className="hover:text-ink">{o.email}</a>}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6">
          <div data-reveal className="rounded-3xl bg-white p-6 shadow-[0_30px_80px_-40px_rgba(21,24,27,.35)] sm:rounded-[2rem] sm:p-12 lg:sticky lg:top-28">
            <h3 className="font-display text-2xl sm:text-3xl">{c.form.title || "Send us a message"}</h3>
            {c.form.text && <p className="mt-3 text-ink-500">{c.form.text}</p>}
            <div className="mt-8"><EnquiryForm /></div>
          </div>
        </div>
      </section>

      {c.mapEmbedUrl && (
        <section className="wrap pb-14 sm:pb-24 lg:pb-32">
          <div data-reveal className="overflow-hidden rounded-3xl border border-ink/10 sm:rounded-[2rem]">
            <iframe src={c.mapEmbedUrl} title="Office location" loading="lazy" className="h-[300px] w-full sm:h-[460px] grayscale-[60%]" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </section>
      )}
    </>
  );
}
