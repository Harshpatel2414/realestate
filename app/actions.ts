"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { EnquiryModel } from "@/lib/models";

type Values = { name: string; phone: string; email: string; message: string };
// `values` is sent back so the form can keep what the visitor typed when there is an error.
export type EnquiryState = { ok?: boolean; error?: string; values?: Values } | undefined;

/** Public enquiry form (contact page and project pages). */
export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  if (form.get("company")) return { ok: true }; // honeypot: bots fill hidden fields

  const field = (k: string, max: number) => String(form.get(k) || "").trim().slice(0, max);
  const values = { name: field("name", 120), phone: field("phone", 30), email: field("email", 160), message: field("message", 2000) };
  const project = field("project", 160);
  const fail = (error: string) => ({ error, values });

  if (!values.name) return fail("Please enter your name");
  if (!/^[+\d][\d\s-]{6,}$/.test(values.phone)) return fail("Please enter a valid phone number");
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) return fail("Please enter a valid email");

  try {
    await connectDB();
    await EnquiryModel.create({ ...values, project, source: project ? "project" : "contact" });
  } catch (err) {
    console.error("Enquiry save failed", err);
    return fail("Something went wrong. Please call us instead.");
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}
