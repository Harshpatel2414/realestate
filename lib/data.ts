import { cache } from "react";
import { connectDB } from "./db";
import { ContentModel, EnquiryModel, ProjectModel } from "./models";
import { CONTENT_DEFAULTS, EMPTY_PROJECT, mergeDefaults } from "./defaults";
import type { ContentKey, ContentMap, Enquiry, Project, ProjectStatus } from "./types";

/** Turns lean Mongo docs (ObjectId, Date) into plain JSON safe for client components. */
const plain = <T,>(v: unknown): T => JSON.parse(JSON.stringify(v));

export const getContent = cache(async <K extends ContentKey>(key: K): Promise<ContentMap[K]> => {
  await connectDB();
  const doc = await ContentModel.findOne({ key }).lean<{ data?: unknown }>();
  return mergeDefaults(CONTENT_DEFAULTS[key], plain(doc?.data ?? {}));
});

export const getSettings = () => getContent("settings");

const toProject = (doc: unknown): Project => mergeDefaults({ _id: "", ...EMPTY_PROJECT } as Project, plain(doc));

/** Published projects for the public site, in display order. */
export const getProjects = cache(async (filter: { status?: ProjectStatus; featured?: boolean } = {}) => {
  await connectDB();
  const q: Record<string, unknown> = { published: true };
  if (filter.status) q.status = filter.status;
  if (filter.featured) q.featured = true;
  const docs = await ProjectModel.find(q).sort({ order: 1, createdAt: -1 }).lean();
  return docs.map(toProject);
});

export const getProjectBySlug = cache(async (slug: string) => {
  await connectDB();
  const doc = await ProjectModel.findOne({ slug: slug.toLowerCase(), published: true }).lean();
  return doc ? toProject(doc) : null;
});

// ---- admin ----

export async function getAllProjects() {
  await connectDB();
  const docs = await ProjectModel.find().sort({ order: 1, createdAt: -1 }).lean();
  return docs.map(toProject);
}

export async function getProjectById(id: string) {
  await connectDB();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const doc = await ProjectModel.findById(id).lean();
  return doc ? toProject(doc) : null;
}

export async function getEnquiries(limit = 200) {
  await connectDB();
  const docs = await EnquiryModel.find().sort({ createdAt: -1 }).limit(limit).lean();
  return plain<Enquiry[]>(docs);
}

export async function getDashboardStats() {
  await connectDB();
  const [byStatus, total, unread, enquiries] = await Promise.all([
    ProjectModel.aggregate<{ _id: ProjectStatus; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    ProjectModel.countDocuments(),
    EnquiryModel.countDocuments({ read: false }),
    EnquiryModel.countDocuments(),
  ]);
  const count = (s: ProjectStatus) => byStatus.find((b) => b._id === s)?.n ?? 0;
  return { total, ongoing: count("ongoing"), upcoming: count("upcoming"), completed: count("completed"), unread, enquiries };
}
