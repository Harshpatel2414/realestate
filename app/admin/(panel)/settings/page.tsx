import ContentEditor from "@/components/admin/ContentEditor";
import { getSettings } from "@/lib/data";

export default async function SettingsPage() {
  const settings = await getSettings();
  return <ContentEditor contentKey="settings" initial={settings as unknown as Record<string, unknown>} />;
}
