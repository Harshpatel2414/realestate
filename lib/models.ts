import mongoose, { Schema, type Model } from "mongoose";
import type { Enquiry, Project } from "./types";

// Explicit document types: letting Mongoose infer them from the schema definitions
// is extremely slow for the type-checker (it runs out of memory).
type ProjectDoc = Omit<Project, "_id" | "createdAt" | "updatedAt">;
type ContentDoc = { key: string; data: unknown };
type EnquiryDoc = Omit<Enquiry, "_id" | "createdAt">;

const opts = { _id: false };

const ProjectSchema = new Schema<ProjectDoc>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: ["upcoming", "ongoing", "completed"], required: true, index: true },
    tagline: { type: String, default: "" },
    type: { type: String, default: "Residential" },
    location: { type: String, default: "" },
    city: { type: String, default: "" },
    price: { type: String, default: "" },
    configurations: { type: String, default: "" },
    area: { type: String, default: "" },
    possession: { type: String, default: "" },
    rera: { type: String, default: "" },
    landArea: { type: String, default: "" },
    units: { type: String, default: "" },
    towers: { type: String, default: "" },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    coverImage: { type: String, default: "" },
    overview: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    gallery: { type: [new Schema<{ url: string; caption: string }>({ url: String, caption: String }, opts)], default: [] },
    amenities: { type: [new Schema<{ name: string; icon: string }>({ name: String, icon: String }, opts)], default: [] },
    specifications: { type: [new Schema<{ label: string; value: string }>({ label: String, value: String }, opts)], default: [] },
    unitTypes: { type: [new Schema<{ type: string; area: string; price: string }>({ type: String, area: String, price: String }, opts)], default: [] },
    nearby: { type: [new Schema<{ name: string; distance: string }>({ name: String, distance: String }, opts)], default: [] },
    plans: { type: [new Schema<{ title: string; subtitle: string; image: string }>({ title: String, subtitle: String, image: String }, opts)], default: [] },
    brochure: { type: new Schema<{ url: string; fileName: string }>({ url: String, fileName: String }, opts), default: () => ({ url: "", fileName: "" }) },
    mapEmbedUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One document per editable page ("settings", "home", "about", "contact", "projects").
const ContentSchema = new Schema<ContentDoc>(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

const EnquirySchema = new Schema<EnquiryDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, default: "" },
    project: { type: String, default: "" },
    source: { type: String, default: "contact" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

function model<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

export const ProjectModel = model<ProjectDoc>("Project", ProjectSchema);
export const ContentModel = model<ContentDoc>("Content", ContentSchema);
export const EnquiryModel = model<EnquiryDoc>("Enquiry", EnquirySchema);
