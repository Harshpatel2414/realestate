import type { Metadata } from "next";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Reveal from "@/components/site/Reveal";
import Splash from "@/components/site/Splash";
import { getProjects, getSettings } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: `${s.siteName}${s.tagline ? ` | ${s.tagline}` : ""}`, template: `%s | ${s.siteName}` },
    description: s.seoDescription || s.footerAbout,
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, projects] = await Promise.all([getSettings(), getProjects()]);
  const projectTitles = Object.fromEntries(projects.map((p) => [p.slug, p.title]));
  return (
    <>
      <Splash siteName={s.siteName} logoUrl={s.logoUrl} projectTitles={projectTitles} />
      <Header siteName={s.siteName} logoUrl={s.logoUrl} phone={s.phone} />
      <main>{children}</main>
      <Footer settings={s} />
      <Reveal />
    </>
  );
}
