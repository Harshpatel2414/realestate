export type ProjectStatus = "upcoming" | "ongoing" | "completed";
export const PROJECT_STATUSES: ProjectStatus[] = ["ongoing", "upcoming", "completed"];
export const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  ongoing: "Ongoing",
  completed: "Completed",
};

export interface Project {
  _id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  tagline: string;
  type: string;
  location: string;
  city: string;
  price: string;
  configurations: string;
  area: string;
  possession: string;
  rera: string;
  landArea: string;
  units: string;
  towers: string;
  progress: number;
  coverImage: string;
  overview: string;
  highlights: string[];
  gallery: { url: string; caption: string }[];
  amenities: { name: string; icon: string }[];
  specifications: { label: string; value: string }[];
  unitTypes: { type: string; area: string; price: string }[];
  nearby: { name: string; distance: string }[];
  plans: { title: string; subtitle: string; image: string }[];
  brochure: { url: string; fileName: string };
  mapEmbedUrl: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IconItem { icon: string; title: string; text: string }

export interface SiteSettings {
  siteName: string;
  logoUrl: string;
  tagline: string;
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  officeHours: string;
  footerAbout: string;
  seoDescription: string;
  socials: { facebook: string; instagram: string; linkedin: string; youtube: string; x: string };
}

export interface HomeContent {
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    images: string[];
    primaryLabel: string;
    primaryLink: string;
    secondaryLabel: string;
    secondaryLink: string;
  };
  stats: { value: string; label: string }[];
  intro: { eyebrow: string; title: string; text: string; image: string; points: string[] };
  featured: { eyebrow: string; title: string; text: string };
  why: { eyebrow: string; title: string; items: IconItem[] };
  testimonials: { eyebrow: string; title: string; items: { quote: string; name: string; role: string; image: string }[] };
  cta: { title: string; text: string; image: string; buttonLabel: string; buttonLink: string };
}

export interface AboutContent {
  hero: { title: string; subtitle: string; image: string };
  story: { eyebrow: string; title: string; text: string; image: string };
  mission: { title: string; text: string };
  vision: { title: string; text: string };
  values: { eyebrow: string; title: string; items: IconItem[] };
  milestones: { eyebrow: string; title: string; items: { year: string; title: string; text: string }[] };
  team: { eyebrow: string; title: string; items: { name: string; role: string; image: string }[] };
}

export interface ContactContent {
  hero: { title: string; subtitle: string; image: string };
  intro: { title: string; text: string };
  offices: { name: string; address: string; phone: string; email: string }[];
  mapEmbedUrl: string;
  form: { title: string; text: string };
}

export interface ProjectsPageContent {
  hero: { title: string; subtitle: string; image: string };
  sections: Record<ProjectStatus, { title: string; text: string }>;
}

export interface ContentMap {
  settings: SiteSettings;
  home: HomeContent;
  about: AboutContent;
  contact: ContactContent;
  projects: ProjectsPageContent;
}
export type ContentKey = keyof ContentMap;
export const CONTENT_KEYS: ContentKey[] = ["settings", "home", "about", "contact", "projects"];

export interface Enquiry {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  project: string;
  source: string;
  read: boolean;
  createdAt: string;
}
