import { notFound } from "next/navigation";
import ContentEditor from "@/components/admin/ContentEditor";
import { getContent } from "@/lib/data";
import type { ContentKey } from "@/lib/types";

const PAGE_KEYS: ContentKey[] = ["home", "about", "projects", "contact"];

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!PAGE_KEYS.includes(key as ContentKey)) notFound();
  const content = await getContent(key as ContentKey);
  return <ContentEditor key={key} contentKey={key as ContentKey} initial={content as unknown as Record<string, unknown>} />;
}
