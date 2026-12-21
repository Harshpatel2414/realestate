import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { uploadToS3 } from "@/lib/s3";

const ALLOWED: Record<string, string[]> = {
  image: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"],
  document: ["application/pdf"],
};
const MAX_BYTES = 25 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const kind = form.get("kind") === "document" ? "document" : "image";
  const folder = String(form.get("folder") || "media").replace(/[^a-z0-9-]/gi, "") || "media";

  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!ALLOWED[kind].includes(file.type)) {
    return NextResponse.json({ error: kind === "image" ? "Please upload an image" : "Please upload a PDF" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File is larger than 25 MB" }, { status: 400 });

  try {
    const { url } = await uploadToS3(folder, file.name, Buffer.from(await file.arrayBuffer()), file.type);
    return NextResponse.json({ url, fileName: file.name });
  } catch (err) {
    console.error("S3 upload failed", err);
    return NextResponse.json({ error: "Upload to storage failed" }, { status: 502 });
  }
}
