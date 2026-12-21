"use client";

import { useActionState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { submitEnquiry } from "@/app/actions";

export default function EnquiryForm({ project = "", compact = false }: { project?: string; compact?: boolean }) {
  const [state, action, pending] = useActionState(submitEnquiry, undefined);
  const v = state?.values;

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <CheckCircle2 size={44} strokeWidth={1.4} className="text-brass" />
        <p className="mt-4 font-display text-2xl">Thank you!</p>
        <p className="mt-2 text-sm text-ink-500">Our team will get in touch with you shortly.</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="project" value={project} />
      {/* honeypot */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input name="name" required placeholder="Full name *" className="field" autoComplete="name" defaultValue={v?.name} />
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <input name="phone" required type="tel" placeholder="Phone number *" className="field" autoComplete="tel" defaultValue={v?.phone} />
        <input name="email" type="email" placeholder="Email address" className="field" autoComplete="email" defaultValue={v?.email} />
      </div>
      <textarea
        name="message"
        defaultValue={v?.message}
        rows={compact ? 3 : 5}
        placeholder={project ? `I'm interested in ${project}…` : "How can we help you?"}
        className="field resize-none"
      />
      {state?.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
      <button disabled={pending} className="btn-ink w-full">
        {pending ? <Loader2 size={16} className="animate-spin" /> : <>Send enquiry <ArrowRight size={16} /></>}
      </button>
      <p className="text-center text-xs text-ink-400">We respect your privacy. No spam, ever.</p>
    </form>
  );
}
