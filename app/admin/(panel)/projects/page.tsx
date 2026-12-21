import Link from "next/link";
import { Plus } from "lucide-react";
import ProjectsTable from "@/components/admin/ProjectsTable";
import { getAllProjects } from "@/lib/data";

export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [projects, { status }] = await Promise.all([getAllProjects(), searchParams]);
  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="mt-1 text-sm text-ink-500">Ongoing, upcoming and completed developments.</p>
        </div>
        <Link href="/admin/projects/new" className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-brass">
          <Plus size={16} /> New project
        </Link>
      </div>
      <ProjectsTable projects={projects} initialStatus={status ?? "all"} />
    </div>
  );
}
