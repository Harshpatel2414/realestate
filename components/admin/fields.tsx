"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, FileText, ImagePlus, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { ICON_NAMES, Icon } from "@/lib/icons";

export const inputCls =
  "w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-400 focus:border-brass focus:ring-4 focus:ring-brass/10";

async function uploadFile(file: File, kind: "image" | "document", folder: string) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", kind);
  fd.append("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed");
  return json as { url: string; fileName: string };
}

function useUploader(kind: "image" | "document", folder: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = async (files: File[]) => {
    setBusy(true);
    setError("");
    try {
      return await Promise.all(files.map((f) => uploadFile(f, kind, folder)));
    } catch (e) {
      setError((e as Error).message);
      return [];
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, upload };
}

function PickButton({ onFiles, multiple, accept, busy, children }: {
  onFiles: (f: File[]) => void; multiple?: boolean; accept: string; busy: boolean; children: React.ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" disabled={busy} onClick={() => ref.current?.click()}
        className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-3.5 py-2 text-sm font-semibold text-ink transition hover:border-ink/40 disabled:opacity-60">
        {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
        {busy ? "Uploading…" : children}
      </button>
      <input ref={ref} type="file" hidden multiple={multiple} accept={accept}
        onChange={(e) => { const f = Array.from(e.target.files || []); e.target.value = ""; if (f.length) onFiles(f); }} />
    </>
  );
}

const Err = ({ msg }: { msg: string }) => (msg ? <p className="mt-2 text-xs font-medium text-red-600">{msg}</p> : null);
// eslint-disable-next-line @next/next/no-img-element
const Thumb = ({ src, className = "" }: { src: string; className?: string }) => <img src={src} alt="" className={`object-cover ${className}`} />;

export function ImageInput({ value, onChange, folder }: { value: string; onChange: (v: string) => void; folder: string }) {
  const { busy, error, upload } = useUploader("image", folder);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-lg border border-ink/10 bg-paper-2">
        {value ? <Thumb src={value} className="h-full w-full" /> : <div className="grid h-full place-items-center text-ink-300"><ImagePlus size={26} strokeWidth={1.3} /></div>}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <PickButton accept="image/*" busy={busy} onFiles={async (f) => { const [r] = await upload(f); if (r) onChange(r.url); }}>
            {value ? "Replace" : "Upload image"}
          </PickButton>
          {value && (
            <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
        <input className={`${inputCls} !py-2 text-xs text-ink-500`} placeholder="…or paste an image URL" value={value} onChange={(e) => onChange(e.target.value)} />
        <Err msg={error} />
      </div>
    </div>
  );
}

/** Ordered image list. With captions it edits {url, caption}[], otherwise string[]. */
export function ImageListInput({ value, onChange, folder, captions }: {
  value: (string | { url: string; caption: string })[]; onChange: (v: unknown[]) => void; folder: string; captions?: boolean;
}) {
  const { busy, error, upload } = useUploader("image", folder);
  const items = value.map((v) => (typeof v === "string" ? { url: v, caption: "" } : v));
  const emit = (next: { url: string; caption: string }[]) => onChange(captions ? next : next.map((x) => x.url));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    emit(next);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((it, i) => (
          <div key={it.url + i} className="group overflow-hidden rounded-lg border border-ink/10 bg-white">
            <div className="relative aspect-[4/3] bg-paper-2">
              <Thumb src={it.url} className="h-full w-full" />
              <span className="absolute left-2 top-2 rounded bg-ink/70 px-1.5 text-[11px] font-semibold text-white">{i + 1}</span>
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 to-transparent p-1.5 opacity-0 transition group-hover:opacity-100">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} className="rounded bg-white/90 p-1 text-ink" aria-label="Move left"><ArrowLeft size={13} /></button>
                  <button type="button" onClick={() => move(i, 1)} className="rounded bg-white/90 p-1 text-ink" aria-label="Move right"><ArrowRight size={13} /></button>
                </div>
                <button type="button" onClick={() => emit(items.filter((_, n) => n !== i))} className="rounded bg-white/90 p-1 text-red-600" aria-label="Remove"><Trash2 size={13} /></button>
              </div>
            </div>
            {captions && (
              <input className="w-full border-t border-ink/10 px-2.5 py-2 text-xs outline-none focus:bg-paper" placeholder="Caption"
                value={it.caption} onChange={(e) => emit(items.map((x, n) => (n === i ? { ...x, caption: e.target.value } : x)))} />
            )}
          </div>
        ))}
      </div>
      <div className={items.length ? "mt-3" : ""}>
        <PickButton accept="image/*" multiple busy={busy} onFiles={async (f) => {
          const res = await upload(f);
          if (res.length) emit([...items, ...res.map((r) => ({ url: r.url, caption: "" }))]);
        }}>
          Add images
        </PickButton>
      </div>
      <Err msg={error} />
    </div>
  );
}

export function DocumentInput({ value, onChange, folder }: {
  value: { url: string; fileName: string }; onChange: (v: { url: string; fileName: string }) => void; folder: string;
}) {
  const { busy, error, upload } = useUploader("document", folder);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {value?.url ? (
        <a href={value.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 rounded-lg border border-ink/10 bg-paper px-3.5 py-2 text-sm font-medium hover:border-ink/30">
          <FileText size={16} className="text-brass" /> {value.fileName || "brochure.pdf"}
        </a>
      ) : (
        <span className="text-sm text-ink-400">No file uploaded</span>
      )}
      <PickButton accept="application/pdf" busy={busy} onFiles={async (f) => { const [r] = await upload(f); if (r) onChange({ url: r.url, fileName: r.fileName }); }}>
        {value?.url ? "Replace PDF" : "Upload PDF"}
      </PickButton>
      {value?.url && (
        <button type="button" onClick={() => onChange({ url: "", fileName: "" })} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
          <Trash2 size={14} /> Remove
        </button>
      )}
      <Err msg={error} />
    </div>
  );
}

export function IconInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-lg border border-ink/15 bg-paper text-brass">
        <Icon name={value} size={20} />
      </span>
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose icon…</option>
        {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </div>
  );
}

export function StringsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  // Keep the raw text locally so blank lines survive while typing.
  const [text, setText] = useState(value.join("\n"));
  return (
    <textarea className={inputCls} rows={Math.max(4, value.length + 1)} value={text}
      onChange={(e) => { setText(e.target.value); onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)); }} />
  );
}

export function ListInput({ value, onChange, itemLabel = "item", titleKey, render, blank }: {
  value: Record<string, unknown>[];
  onChange: (v: Record<string, unknown>[]) => void;
  itemLabel?: string;
  titleKey?: string;
  blank: () => Record<string, unknown>;
  render: (item: Record<string, unknown>, set: (item: Record<string, unknown>) => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(open === i ? j : open);
  };
  const iconBtn = "rounded-md p-1.5 text-ink-400 transition hover:bg-paper-2 hover:text-ink";

  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="rounded-lg border border-ink/10 bg-paper/50">
          <div className="flex items-center gap-2 px-3 py-2">
            <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-semibold">
              <ChevronDown size={16} className={`shrink-0 text-ink-400 transition ${open === i ? "" : "-rotate-90"}`} />
              <span className="truncate">{String((titleKey && item[titleKey]) || `${itemLabel[0].toUpperCase()}${itemLabel.slice(1)} ${i + 1}`)}</span>
            </button>
            <button type="button" onClick={() => move(i, -1)} className={iconBtn} aria-label="Move up"><ArrowUp size={14} /></button>
            <button type="button" onClick={() => move(i, 1)} className={iconBtn} aria-label="Move down"><ArrowDown size={14} /></button>
            <button type="button" onClick={() => { onChange(value.filter((_, n) => n !== i)); setOpen(null); }} className={`${iconBtn} hover:!bg-red-50 hover:!text-red-600`} aria-label="Delete"><Trash2 size={14} /></button>
          </div>
          {open === i && (
            <div className="border-t border-ink/10 bg-white p-4">
              {render(item, (next) => onChange(value.map((x, n) => (n === i ? next : x))))}
            </div>
          )}
        </div>
      ))}
      <button type="button" onClick={() => { onChange([...value, blank()]); setOpen(value.length); }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/25 px-3.5 py-2 text-sm font-semibold text-ink-500 transition hover:border-brass hover:text-brass">
        <Plus size={15} /> Add {itemLabel}
      </button>
    </div>
  );
}
