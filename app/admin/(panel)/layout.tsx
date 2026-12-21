import type { Metadata } from "next";
import Sidebar from "@/components/admin/Sidebar";
import { getDashboardStats, getSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const [settings, stats] = await Promise.all([getSettings(), getDashboardStats()]);
  return (
    <div className="min-h-screen bg-[#f4f2ee] text-ink">
      <Sidebar siteName={settings.siteName} unread={stats.unread} email={session.email} />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
