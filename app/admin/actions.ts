"use server";

import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { ContentModel, EnquiryModel, ProjectModel } from "@/lib/models";
import { SESSION_COOKIE, SESSION_MAX_AGE, createSession } from "@/lib/auth";
import { requireAdmin } from "@/lib/session";
import { EMPTY_PROJECT } from "@/lib/defaults";
import { CONTENT_KEYS, PROJECT_STATUSES, type ContentKey, type Project } from "@/lib/types";

/** Every save goes live: drop the cached public pages so the next visit re-renders them. */
function publish() {
  revalidatePath("/", "layout");
}

const sameSecret = (a: string, b: string) =>
  crypto.timingSafeEqual(crypto.createHash("sha256").update(a).digest(), crypto.createHash("sha256").update(b).digest());

export async function login(_prev: { error?: string; email?: string } | undefined, form: FormData) {
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const okEmail = sameSecret(email, (process.env.ADMIN_EMAIL || "").toLowerCase());
  const okPass = sameSecret(password, process.env.ADMIN_PASSWORD || "");
  if (!process.env.ADMIN_PASSWORD || !okEmail || !okPass) return { error: "Invalid email or password", email };

  (await cookies()).set(SESSION_COOKIE, await createSession(email), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  const next = String(form.get("next") || "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function saveContent(key: ContentKey, data: unknown) {
  await requireAdmin();
  if (!CONTENT_KEYS.includes(key) || !data || typeof data !== "object") return { error: "Invalid content" };
  await connectDB();
  await ContentModel.updateOne({ key }, { $set: { data } }, { upsert: true });
  publish();
  return { ok: true };
}

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const list = <T,>(v: unknown, map: (x: Record<string, unknown>) => T, keep: (x: T) => boolean) =>
  Array.isArray(v) ? v.map((x) => map(x && typeof x === "object" ? (x as Record<string, unknown>) : {})).filter(keep) : [];

/** Whitelists and normalises project fields coming from the admin form. */
function cleanProject(input: Partial<Project>) {
  const p = { ...EMPTY_PROJECT, ...input };
  return {
    title: str(p.title),
    slug: slugify(str(p.slug) || str(p.title)),
    status: PROJECT_STATUSES.includes(p.status) ? p.status : "upcoming",
    tagline: str(p.tagline), type: str(p.type), location: str(p.location), city: str(p.city),
    price: str(p.price), configurations: str(p.configurations), area: str(p.area), possession: str(p.possession),
    rera: str(p.rera), landArea: str(p.landArea), units: str(p.units), towers: str(p.towers),
    progress: Math.min(100, Math.max(0, Number(p.progress) || 0)),
    coverImage: str(p.coverImage),
    overview: str(p.overview),
    highlights: Array.isArray(p.highlights) ? p.highlights.map(str).filter(Boolean) : [],
    gallery: list(p.gallery, (g) => ({ url: str(g.url), caption: str(g.caption) }), (g) => !!g.url),
    amenities: list(p.amenities, (a) => ({ name: str(a.name), icon: str(a.icon) }), (a) => !!a.name),
    specifications: list(p.specifications, (s) => ({ label: str(s.label), value: str(s.value) }), (s) => !!s.label),
    unitTypes: list(p.unitTypes, (u) => ({ type: str(u.type), area: str(u.area), price: str(u.price) }), (u) => !!u.type),
    nearby: list(p.nearby, (n) => ({ name: str(n.name), distance: str(n.distance) }), (n) => !!n.name),
    plans: list(p.plans, (x) => ({ title: str(x.title), subtitle: str(x.subtitle), image: str(x.image) }), (x) => !!x.image),
    brochure: { url: str(p.brochure?.url), fileName: str(p.brochure?.fileName) },
    mapEmbedUrl: str(p.mapEmbedUrl),
    featured: !!p.featured,
    published: !!p.published,
    order: Number(p.order) || 0,
  };
}

export async function saveProject(id: string | null, input: Partial<Project>) {
  await requireAdmin();
  const data = cleanProject(input);
  if (!data.title) return { error: "Title is required" };
  if (!data.slug) return { error: "Slug is required" };
  await connectDB();
  const clash = await ProjectModel.findOne({ slug: data.slug, ...(id ? { _id: { $ne: id } } : {}) }).lean();
  if (clash) return { error: `Another project already uses the URL "${data.slug}"` };

  let savedId = id;
  if (id) {
    const res = await ProjectModel.updateOne({ _id: id }, { $set: data });
    if (!res.matchedCount) return { error: "Project not found" };
  } else {
    savedId = String((await ProjectModel.create(data))._id);
  }
  publish();
  return { ok: true, id: savedId, slug: data.slug };
}

export async function setProjectFlags(id: string, flags: { published?: boolean; featured?: boolean }) {
  await requireAdmin();
  await connectDB();
  const $set: Record<string, boolean> = {};
  if (typeof flags.published === "boolean") $set.published = flags.published;
  if (typeof flags.featured === "boolean") $set.featured = flags.featured;
  await ProjectModel.updateOne({ _id: id }, { $set });
  publish();
}

export async function deleteProject(id: string) {
  await requireAdmin();
  await connectDB();
  await ProjectModel.deleteOne({ _id: id });
  publish();
}

export async function setEnquiryRead(id: string, read: boolean) {
  await requireAdmin();
  await connectDB();
  await EnquiryModel.updateOne({ _id: id }, { $set: { read } });
  revalidatePath("/admin", "layout");
}

export async function deleteEnquiry(id: string) {
  await requireAdmin();
  await connectDB();
  await EnquiryModel.deleteOne({ _id: id });
  revalidatePath("/admin", "layout");
}
