import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import ProjectTabs from "@/components/site/ProjectTabs";
import { getContent, getProjects } from "@/lib/data";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const [content, projects] = await Promise.all([getContent("projects"), getProjects()]);
  return (
    <>
      <PageHero title={content.hero.title} subtitle={content.hero.subtitle} image={content.hero.image} crumb="Projects" />
      <div className="wrap pb-14 sm:pb-24 lg:pb-32">
        <ProjectTabs projects={projects} sections={content.sections} />
      </div>
    </>
  );
}
