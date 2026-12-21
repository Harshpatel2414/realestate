import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client: S3Client | undefined;
function s3() {
  client ??= new S3Client({ region: process.env.AWS_REGION });
  return client;
}

const bucket = () => process.env.AWS_S3_BUCKET as string;
const baseUrl = () => `https://${bucket()}.s3.${process.env.AWS_REGION}.amazonaws.com/`;

export function slugifyFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "file";
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^a-z0-9.]/g, "") : "";
  return base.slice(0, 60) + ext;
}

/** Uploads to `<prefix>/<folder>/<timestamp>-<name>` and returns the public URL. */
export async function uploadToS3(folder: string, fileName: string, body: Buffer | Uint8Array, contentType: string) {
  const prefix = process.env.AWS_S3_PREFIX || "realestate";
  const key = `${prefix}/${folder}/${Date.now()}-${slugifyFileName(fileName)}`;
  await s3().send(
    new PutObjectCommand({
      Bucket: bucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return { key, url: baseUrl() + key };
}

/** For a file in our bucket, a short-lived link that makes the browser download it. */
export async function downloadLink(url: string, fileName: string) {
  if (!url.startsWith(baseUrl())) return url;
  const Key = decodeURIComponent(url.slice(baseUrl().length));
  const safeName = fileName.replace(/["\\]/g, "");
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: bucket(), Key, ResponseContentDisposition: `attachment; filename="${safeName}"` }),
    { expiresIn: 300 }
  );
}
