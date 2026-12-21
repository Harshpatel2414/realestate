"use client";

import { useState, useTransition } from "react";
import { Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { deleteEnquiry, setEnquiryRead } from "@/app/admin/actions";
import type { Enquiry } from "@/lib/types";

export default function EnquiriesList({ enquiries }: { enquiries: Enquiry[] }) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [pending, start] = useTransition();
  const rows = filter === "unread" ? enquiries.filter((e) => !e.read) : enquiries;

  return (
    <div className={`mt-8 overflow-hidden rounded-2xl border border-ink/10 bg-white transition ${pending ? "opacity-60" : ""}`}>
      <div className="flex gap-1 border-b border-ink/10 p-4">
        {(["all", "unread"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize transition ${filter === f ? "bg-ink text-white" : "text-ink-500 hover:bg-paper"}`}>
            {f} <span className="ml-1 opacity-60">{f === "all" ? enquiries.length : enquiries.filter((e) => !e.read).length}</span>
          </button>
        ))}
      </div>
      <ul className="divide-y divide-ink/5">
        {rows.map((e) => (
          <li key={e._id} className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start ${e.read ? "" : "bg-brass/[0.04]"}`}>
            <span className={`mt-2 hidden h-2 w-2 shrink-0 rounded-full sm:block ${e.read ? "bg-ink/15" : "bg-brass"}`} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="font-semibold">{e.name}</p>
                <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-semibold text-ink-500">{e.project || "General enquiry"}</span>
                <span className="text-xs text-ink-400">
                  {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-500">
                <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 hover:text-ink"><Phone size={13} /> {e.phone}</a>
                {e.email && <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 hover:text-ink"><Mail size={13} /> {e.email}</a>}
              </div>
              {e.message && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{e.message}</p>}
            </div>
            <div className="flex shrink-0 gap-1">
              <button onClick={() => start(() => setEnquiryRead(e._id, !e.read))} title={e.read ? "Mark as unread" : "Mark as read"}
                className="rounded-md p-2 text-ink-500 hover:bg-paper-2 hover:text-ink">
                {e.read ? <Mail size={16} /> : <MailOpen size={16} />}
              </button>
              <button onClick={() => { if (confirm("Delete this enquiry?")) start(() => deleteEnquiry(e._id)); }} title="Delete"
                className="rounded-md p-2 text-ink-500 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="p-12 text-center text-sm text-ink-400">No enquiries.</li>}
      </ul>
    </div>
  );
}
