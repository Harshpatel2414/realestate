import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Download, FileText, MapPin, MessageSquare, Navigation, Phone } from "lucide-react";
import Img from "@/components/site/Img";
import Gallery from "@/components/site/Gallery";
import PlansViewer from "@/components/site/PlansViewer";
import EnquiryForm from "@/components/site/EnquiryForm";
import ProjectCard, { statusPill } from "@/components/site/ProjectCard";
import SectionHeading from "@/components/site/SectionHeading";
import PhotosButton from "@/components/site/PhotosButton";
import ProjectNav from "@/components/site/ProjectNav";
import ProgressStages from "@/components/site/ProgressStages";
import { Icon } from "@/lib/icons";
import { getProjectBySlug, getProjects, getSettings } from "@/lib/data";
import { STATUS_LABEL } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

// Rendered on first visit, then cached until the admin saves a change.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline || p.overview.slice(0, 160),
    openGraph: { images: p.coverImage ? [p.coverImage] : [] },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const p = await getProjectBySlug((await params).slug);
  if (!p) notFound();
  const [all, settings] = await Promise.all([getProjects({ status: p.status }), getSettings()]);
  const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);

  const place = [p.location, p.city].filter(Boolean).join(", ");
  const brochureHref = p.brochure.url ? `/api/brochure/${p.slug}` : "";
  const photos = p.gallery.length ? p.gallery : p.coverImage ? [{ url: p.coverImage, caption: p.title }] : [];

  const facts = [
    ["Starting price", p.price],
    ["Configurations", p.configurations],
    ["Carpet area", p.area],
    [p.status === "completed" ? "Completed" : "Possession", p.possession],
    ["Land parcel", p.landArea],
    ["Total units", p.units],
  ].filter(([, v]) => v);

  const nav = (
    [
      ["overview", "Overview", true],
      ["pricing", "Pricing", p.unitTypes.length > 0],
      ["gallery", "Gallery", p.gallery.length > 0],
      ["amenities", "Amenities", p.amenities.length > 0],
      ["plans", "Plans", p.plans.length > 0],
      ["specifications", "Specifications", p.specifications.length > 0],
      ["location", "Location", !!p.mapEmbedUrl || p.nearby.length > 0],
    ] as [string, string, boolean][]
  )
    .filter(([, , show]) => show)
    .map(([id, label]) => [id, label] as [string, string]);

  return (
    <>
      {/* Hero */}
      <section className="hero-intro relative flex min-h-[74svh] items-end sm:min-h-[84svh] lg:min-h-[92svh] overflow-hidden bg-ink text-white">
        <Img src={p.coverImage} alt={p.title} fill priority sizes="100vw" className="animate-ken-burns object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 to-transparent" />
        <div className="wrap relative flex items-end justify-between gap-10 pb-24 pt-32 sm:pb-36 sm:pt-40">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="animate-fade-up truncate text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60 sm:text-xs">
              <Link href="/" className="hover:text-white">Home</Link>
              <span className="mx-2 text-brass-light sm:mx-3">/</span>
              <Link href={`/projects#${p.status}`} className="hover:text-white">Projects</Link>
              <span className="mx-2 text-brass-light sm:mx-3">/</span>
              <span className="text-white">{p.title}</span>
            </nav>
            <div className="mt-5 flex animate-fade-up flex-wrap items-center gap-2 [--ad:.1s] sm:mt-7 sm:gap-2.5">
              <span className={`pill ${statusPill[p.status]}`}>{STATUS_LABEL[p.status]}</span>
              {p.type && <span className="pill border border-white/30 text-white">{p.type}</span>}
              {p.rera && <span className="pill hidden border border-white/20 text-white/70 sm:inline-flex">RERA {p.rera}</span>}
            </div>
            <h1 className="h-display mt-4 max-w-4xl animate-fade-up break-words text-[2.35rem] [--ad:.15s] sm:mt-6 sm:text-6xl lg:text-[5.5rem]">{p.title}</h1>
            {p.tagline && <p className="mt-5 hidden max-w-2xl animate-fade-up text-lg text-white/80 [--ad:.2s] sm:block lg:text-xl">{p.tagline}</p>}
            {place && (
              <p className="mt-3 flex animate-fade-up items-center gap-2 text-sm text-white/75 [--ad:.25s] sm:mt-5 sm:text-base">
                <MapPin size={17} className="shrink-0 text-brass-light" /> {place}
              </p>
            )}
            {/* Phones get brochure/enquire from the bottom action bar, so only Photos shows here. */}
            <div className="mt-6 flex animate-fade-up flex-wrap gap-3 [--ad:.3s] sm:mt-9 sm:gap-4">
              {brochureHref && (
                <a href={brochureHref} className="btn-brass hidden sm:inline-flex"><Download size={16} /> Download brochure</a>
              )}
              <a href="#enquire" className="btn-ghost-light hidden sm:inline-flex">Enquire now</a>
              <div className="lg:hidden"><PhotosButton images={photos} variant="button" /></div>
            </div>
          </div>
          <div className="hidden shrink-0 animate-fade-up [--ad:.35s] lg:block">
            <PhotosButton images={photos} variant="panel" />
          </div>
        </div>
      </section>

      {/* Key facts */}
      {facts.length > 0 && (
        <div className="wrap relative z-10 -mt-12 sm:-mt-20">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-ink/10 shadow-[0_30px_80px_-40px_rgba(21,24,27,.45)] sm:rounded-[1.75rem] md:grid-cols-3 lg:grid-cols-6">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-white p-4 sm:p-7">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400 sm:text-[11px]">{k}</dt>
                <dd className="mt-1.5 font-display text-[1.05rem] leading-snug sm:mt-2 sm:text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <ProjectNav items={nav} brochureHref={brochureHref} />

      {/* Overview + enquiry */}
      <section id="overview" className="wrap grid scroll-mt-36 gap-10 py-14 sm:py-24 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-7">
          <SectionHeading eyebrow="Overview" title={p.tagline || p.title} />
          <div data-reveal className="lead rich mt-8">
            {p.overview.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
          </div>

          {p.status === "ongoing" && p.progress > 0 && <ProgressStages progress={p.progress} />}

          {p.highlights.length > 0 && (
            <div data-reveal className="mt-12">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-400">Project highlights</p>
              <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 border-b border-ink/10 pb-4 font-medium">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brass/10 text-brass">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {p.rera && (
            <p className="mt-10 text-sm text-ink-400">
              RERA registration: <span className="font-semibold text-ink-500">{p.rera}</span>
            </p>
          )}
        </div>

        <aside id="enquire" className="scroll-mt-36 lg:col-span-5">
          <div className="rounded-3xl bg-white p-6 shadow-[0_30px_80px_-40px_rgba(21,24,27,.35)] sm:p-10 lg:sticky lg:top-40">
            <p className="eyebrow">Interested?</p>
            <h3 className="mt-4 font-display text-2xl sm:text-3xl">Book a site visit</h3>
            <p className="mt-2 text-sm text-ink-500">Share your details and our sales team will call you back.</p>
            <div className="mt-8"><EnquiryForm project={p.title} compact /></div>
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-6 text-sm text-ink-500 hover:text-ink">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brass/10 text-brass"><Phone size={16} /></span>
                <span>Prefer to talk? <span className="block font-semibold text-ink">{settings.phone}</span></span>
              </a>
            )}
          </div>
        </aside>
      </section>

      {/* Configurations & pricing */}
      {p.unitTypes.length > 0 && (
        <section id="pricing" className="scroll-mt-36 bg-paper-2 py-14 sm:py-24">
          <div className="wrap">
            <div className="flex items-end justify-between gap-6">
              <SectionHeading eyebrow="Configurations" title="Homes & pricing" />
              <a href="#enquire" className="btn-outline hidden shrink-0 sm:inline-flex"><MessageSquare size={16} /> Request price breakup</a>
            </div>

            {/* Table on tablets and up */}
            <div data-reveal className="mt-12 hidden overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white md:block">
              <table className="w-full text-left">
                <thead className="bg-brass text-[11px] uppercase tracking-[0.18em] text-white/85">
                  <tr>
                    <th className="px-8 py-5 font-semibold">Configuration</th>
                    <th className="px-8 py-5 font-semibold">Carpet area</th>
                    <th className="px-8 py-5 font-semibold">Price</th>
                    <th className="px-8 py-5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {p.unitTypes.map((u, i) => (
                    <tr key={u.type + i} className="transition hover:bg-paper-2">
                      <td className="px-8 py-6 font-display text-2xl">{u.type}</td>
                      <td className="px-8 py-6 text-ink-500">{u.area || "—"}</td>
                      <td className="px-8 py-6 font-semibold">{u.price || "On request"}</td>
                      <td className="px-8 py-6 text-right">
                        <a href="#enquire" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brass hover:text-coral">
                          Enquire <ArrowRight size={15} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards on phones */}
            <div className="mt-8 grid gap-3 md:hidden">
              {p.unitTypes.map((u, i) => (
                <a key={u.type + i} href="#enquire" data-reveal className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white p-5 transition active:scale-[.99] active:border-brass">
                  <div className="min-w-0">
                    <p className="font-display text-xl">{u.type}</p>
                    {u.area && <p className="mt-1 text-sm text-ink-500">{u.area}</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold">{u.price || "On request"}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brass">Enquire <ArrowRight size={13} /></p>
                  </div>
                </a>
              ))}
            </div>
            <p className="mt-6 text-xs text-ink-400">Prices are indicative and exclusive of registration, stamp duty and applicable taxes.</p>
          </div>
        </section>
      )}

      {/* Gallery */}
      {p.gallery.length > 0 && (
        <section id="gallery" className="scroll-mt-36 bg-white py-14 sm:py-24">
          <div className="wrap">
            <SectionHeading eyebrow="Gallery" title="A closer look" />
            <div className="mt-8 sm:mt-12"><Gallery images={p.gallery} /></div>
          </div>
        </section>
      )}

      {/* Amenities */}
      {p.amenities.length > 0 && (
        <section id="amenities" className="scroll-mt-36 bg-paper-2 py-14 sm:py-24">
          <div className="wrap">
            <SectionHeading eyebrow="Amenities" title="Everything you need, within the gates" />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {p.amenities.map((a, i) => (
                <div key={a.name + i} data-reveal style={{ ["--d" as string]: `${(i % 5) * 60}ms` }} className="group rounded-2xl border border-ink/5 bg-white p-5 transition duration-500 hover:-translate-y-1 hover:border-brass/30 hover:shadow-[0_20px_40px_-28px_rgba(15,37,48,.5)] sm:rounded-3xl sm:p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-brass/10 text-brass transition duration-500 group-hover:bg-coral group-hover:text-white">
                    <Icon name={a.icon} size={24} />
                  </span>
                  <p className="mt-5 text-sm font-medium leading-snug sm:mt-6 sm:text-base">{a.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Plans */}
      {p.plans.length > 0 && (
        <section id="plans" className="wrap scroll-mt-36 py-14 sm:py-24">
          <SectionHeading eyebrow="Architecture" title="Master & floor plans" text="Thoughtfully planned layouts that make the most of light, air and space." />
          <div data-reveal className="mt-8 sm:mt-12"><PlansViewer plans={p.plans} /></div>
        </section>
      )}

      {/* Specifications */}
      {p.specifications.length > 0 && (
        <section id="specifications" className="scroll-mt-36 bg-paper-2 py-14 sm:py-24">
          <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow="Specifications" title="Built with care" />
            </div>
            <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
              {p.specifications.map((s, i) => (
                <div key={s.label + i} data-reveal className="border-b border-ink/10 py-5 sm:py-6">
                  <dt className="font-display text-lg sm:text-xl">{s.label}</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-ink-500 sm:mt-2 sm:text-base">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Location */}
      {(p.mapEmbedUrl || p.nearby.length > 0) && (
        <section id="location" className="wrap scroll-mt-36 py-14 sm:py-24">
          <SectionHeading eyebrow="Location" title={place || "Location"} />
          <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 lg:grid-cols-12 lg:gap-8">
            {p.mapEmbedUrl && (
              <div data-reveal className={`overflow-hidden rounded-3xl border border-ink/10 sm:rounded-[2rem] ${p.nearby.length ? "lg:col-span-8" : "lg:col-span-12"}`}>
                <iframe src={p.mapEmbedUrl} title={`${p.title} location`} loading="lazy" className="h-[280px] w-full grayscale-[60%] sm:h-[440px] lg:h-full lg:min-h-[460px]" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            )}
            {p.nearby.length > 0 && (
              <div data-reveal className={`rounded-3xl bg-gradient-to-br from-brass to-brass-dark p-6 text-white sm:rounded-[2rem] sm:p-8 ${p.mapEmbedUrl ? "lg:col-span-4" : "lg:col-span-12"}`}>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                  <Navigation size={14} /> Around the neighbourhood
                </p>
                <ul className="mt-6 divide-y divide-white/15">
                  {p.nearby.map((n, i) => (
                    <li key={n.name + i} className="flex items-baseline justify-between gap-4 py-3.5 text-[15px] sm:py-4 sm:text-base">
                      <span className="text-white/90">{n.name}</span>
                      <span className="shrink-0 rounded-full bg-white/15 px-3 py-0.5 text-sm font-semibold">{n.distance}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Brochure */}
      {brochureHref && (
        <section className="wrap pb-16 sm:pb-24">
          <div data-reveal className="flex flex-col items-start gap-6 rounded-3xl bg-gradient-to-r from-brass-dark via-brass to-brass p-6 text-white sm:gap-8 sm:rounded-[2rem] sm:p-14 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 sm:h-16 sm:w-16"><FileText size={26} strokeWidth={1.4} /></span>
              <div>
                <h3 className="font-display text-[1.6rem] leading-tight sm:text-3xl">Download the {p.title} brochure</h3>
                <p className="mt-1 text-white/75">Floor plans, specifications, pricing and more, in one PDF.</p>
              </div>
            </div>
            <a href={brochureHref} className="btn-light shrink-0"><Download size={16} /> Download PDF</a>
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-paper-2 py-14 sm:py-24">
          <div className="wrap">
            <div className="flex items-end justify-between gap-6">
              <SectionHeading eyebrow={`More ${STATUS_LABEL[p.status].toLowerCase()} projects`} title="You may also like" />
              <Link href={`/projects#${p.status}`} className="btn-outline hidden shrink-0 sm:inline-flex">View all <ArrowRight size={16} /></Link>
            </div>
            <div className="rail mt-8 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => <ProjectCard key={r._id} project={r} delay={i * 100} />)}
            </div>
          </div>
        </section>
      )}

      {/* Mobile action bar */}
      <div data-mobile-cta className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-3 pt-3 shadow-[0_-10px_30px_-20px_rgba(15,37,48,.4)] backdrop-blur-xl [padding-bottom:max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-xl gap-2">
          {settings.phone && (
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} aria-label="Call us" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-coral text-white">
              <Phone size={18} />
            </a>
          )}
          {brochureHref && (
            <a href={brochureHref} className="btn-outline h-12 flex-1 !px-3 !text-xs"><Download size={15} /> Brochure</a>
          )}
          <a href="#enquire" className="btn-brass h-12 flex-1 !px-3 !text-xs">Enquire now</a>
        </div>
      </div>
    </>
  );
}
