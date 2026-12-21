import { notFound } from "next/navigation";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { getProjectById } from "@/lib/data";
import { EMPTY_PROJECT } from "@/lib/defaults";
import type { Project } from "@/lib/types";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project: Project | null = id === "new" ? { _id: "", ...EMPTY_PROJECT, published: false } : await getProjectById(id);
  if (!project) notFound();
  return <ProjectEditor key={project._id || "new"} initial={project} />;
}
