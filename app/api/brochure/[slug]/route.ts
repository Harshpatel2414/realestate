import { NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/data";
import { downloadLink } from "@/lib/s3";

export const dynamic = "force-dynamic";

/** Sends the visitor to the project's brochure as a file download. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project?.brochure.url) return NextResponse.redirect(new URL(`/projects/${slug}`, req.url));
  const name = project.brochure.fileName || `${project.slug}-brochure.pdf`;
  return NextResponse.redirect(await downloadLink(project.brochure.url, name));
}
