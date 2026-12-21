import type { ContentMap, Project } from "./types";

// Shape of every editable page. Stored content is merged over these,
// so a field added later never crashes a page that was saved earlier.
export const CONTENT_DEFAULTS: ContentMap = {
  settings: {
    siteName: "Your Company",
    logoUrl: "",
    tagline: "",
    phone: "",
    email: "",
    whatsapp: "",
    address: "",
    officeHours: "",
    footerAbout: "",
    seoDescription: "",
    socials: { facebook: "", instagram: "", linkedin: "", youtube: "", x: "" },
  },
  home: {
    hero: { eyebrow: "", title: "", subtitle: "", images: [], primaryLabel: "", primaryLink: "", secondaryLabel: "", secondaryLink: "" },
    stats: [],
    intro: { eyebrow: "", title: "", text: "", image: "", points: [] },
    featured: { eyebrow: "", title: "", text: "" },
    why: { eyebrow: "", title: "", items: [] },
    testimonials: { eyebrow: "", title: "", items: [] },
    cta: { title: "", text: "", image: "", buttonLabel: "", buttonLink: "" },
  },
  about: {
    hero: { title: "About us", subtitle: "", image: "" },
    story: { eyebrow: "", title: "", text: "", image: "" },
    mission: { title: "", text: "" },
    vision: { title: "", text: "" },
    values: { eyebrow: "", title: "", items: [] },
    milestones: { eyebrow: "", title: "", items: [] },
    team: { eyebrow: "", title: "", items: [] },
  },
  contact: {
    hero: { title: "Contact", subtitle: "", image: "" },
    intro: { title: "", text: "" },
    offices: [],
    mapEmbedUrl: "",
    form: { title: "", text: "" },
  },
  projects: {
    hero: { title: "Projects", subtitle: "", image: "" },
    sections: {
      ongoing: { title: "Ongoing", text: "" },
      upcoming: { title: "Upcoming", text: "" },
      completed: { title: "Completed", text: "" },
    },
  },
};

export const EMPTY_PROJECT: Omit<Project, "_id"> = {
  title: "",
  slug: "",
  status: "upcoming",
  tagline: "",
  type: "Residential",
  location: "",
  city: "",
  price: "",
  configurations: "",
  area: "",
  possession: "",
  rera: "",
  landArea: "",
  units: "",
  towers: "",
  progress: 0,
  coverImage: "",
  overview: "",
  highlights: [],
  gallery: [],
  amenities: [],
  specifications: [],
  unitTypes: [],
  nearby: [],
  plans: [],
  brochure: { url: "", fileName: "" },
  mapEmbedUrl: "",
  featured: false,
  published: true,
  order: 0,
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export function mergeDefaults<T>(defaults: T, data: unknown): T {
  if (!isObj(defaults) || !isObj(data)) return (data === undefined || data === null ? defaults : data) as T;
  const out: Record<string, unknown> = { ...defaults };
  for (const k of Object.keys(data)) out[k] = mergeDefaults((defaults as Record<string, unknown>)[k], data[k]);
  return out as T;
}
