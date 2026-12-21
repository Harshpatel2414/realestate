import EnquiriesList from "@/components/admin/EnquiriesList";
import { getEnquiries } from "@/lib/data";

export default async function EnquiriesPage() {
  const enquiries = await getEnquiries();
  return (
    <div className="pt-8">
      <h1 className="text-2xl font-bold">Enquiries</h1>
      <p className="mt-1 text-sm text-ink-500">Messages from the contact page and project pages.</p>
      <EnquiriesList enquiries={enquiries} />
    </div>
  );
}
