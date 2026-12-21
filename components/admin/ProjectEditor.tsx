"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Trash2 } from "lucide-react";
import SchemaForm from "./SchemaForm";
import SaveBar, { type SaveState } from "./SaveBar";
import { PROJECT_SCHEMA } from "@/lib/admin-schemas";
import { deleteProject, saveProject } from "@/app/admin/actions";
import type { Project } from "@/lib/types";

export default function ProjectEditor({ initial }: { initial: Project }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(!initial._id);
  const [state, setState] = useState<SaveState>({ status: "idle" });
  const [savedSlug, setSavedSlug] = useState(initial.slug);
  const isNew = !initial._id;

  const update = (v: Project) => { setValue(v); setDirty(true); };

  const save = async () => {
    setState({ status: "saving" });
    try {
      const res = await saveProject(value._id || null, value);
      if (res.error) return setState({ status: "error", message: res.error });
      setValue((v) => ({ ...v, slug: res.slug! }));
      setSavedSlug(res.slug!);
      setDirty(false);
      setState({ status: "saved" });
      if (isNew) router.replace(`/admin/projects/${res.id}`);
    } catch {
      setState({ status: "error", message: "Could not save. Check your connection and try again." });
    }
  };

  const remove = async () => {
    if (!confirm(`Delete "${value.title}"? This cannot be undone.`)) return;
    await deleteProject(value._id);
    router.replace("/admin/projects");
  };

  return (
    <>
      <SaveBar
        title={isNew ? "New project" : value.title || "Untitled project"}
        subtitle={value.published ? "Published: visible on the website" : "Draft: hidden from the website"}
        dirty={dirty}
        state={state}
        onSave={save}
        viewHref={!isNew && initial.published ? `/projects/${savedSlug}` : undefined}
      >
        {!isNew && (
          <button onClick={remove} className="rounded-lg p-2.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Delete project" title="Delete project">
            <Trash2 size={18} />
          </button>
        )}
      </SaveBar>

      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="order-2 xl:order-1">
          <SchemaForm sections={PROJECT_SCHEMA} value={value} onChange={update} folder={`projects-${value.slug || "new"}`} />
        </div>
        <aside className="order-1 xl:order-2">
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-white p-6 xl:sticky xl:top-28">
            <h2 className="text-base font-bold">Visibility</h2>
            <Toggle label="Published" hint="Show this project on the website" checked={value.published} onChange={(published) => update({ ...value, published })} />
            <Toggle label="Featured" hint="Show on the home page" checked={value.featured} onChange={(featured) => update({ ...value, featured })} icon />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-500">Display order</label>
              <input type="number" value={value.order} onChange={(e) => update({ ...value, order: Number(e.target.value) })}
                className="w-full rounded-lg border border-ink/15 px-3.5 py-2.5 text-sm outline-none focus:border-brass" />
              <p className="mt-1.5 text-xs text-ink-400">Lower numbers appear first.</p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

function Toggle({ label, hint, checked, onChange, icon }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void; icon?: boolean }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 text-left">
      <span>
        <span className="flex items-center gap-1.5 text-sm font-semibold">{icon && <Star size={14} className={checked ? "fill-brass text-brass" : "text-ink-400"} />}{label}</span>
        <span className="block text-xs text-ink-400">{hint}</span>
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-brass" : "bg-ink/15"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}
