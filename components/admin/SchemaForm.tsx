"use client";

import type { Field, Section } from "@/lib/admin-schemas";
import { DocumentInput, IconInput, ImageInput, ImageListInput, ListInput, StringsInput, inputCls } from "./fields";

type Obj = Record<string, unknown>;

export function getPath(obj: Obj, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Obj)[k] : undefined), obj);
}

export function setPath<T extends Obj>(obj: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...obj, [head]: value };
  const child = (obj[head] && typeof obj[head] === "object" ? obj[head] : {}) as Obj;
  return { ...obj, [head]: setPath(child, rest.join("."), value) };
}

function blankItem(fields: Field[]): Obj {
  return Object.fromEntries(fields.map((f) => [f.key, f.type === "toggle" ? false : f.type === "number" ? 0 : ""]));
}

function FieldInput({ field, value, onChange, folder }: { field: Field; value: unknown; onChange: (v: unknown) => void; folder: string }) {
  switch (field.type) {
    case "textarea":
      return <textarea className={inputCls} rows={field.rows ?? 3} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <input type="number" className={inputCls} value={(value as number) ?? 0} onChange={(e) => onChange(Number(e.target.value))} />;
    case "select":
      return (
        <select className={inputCls} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case "toggle":
      return <input type="checkbox" className="h-5 w-5 accent-brass" checked={!!value} onChange={(e) => onChange(e.target.checked)} />;
    case "icon":
      return <IconInput value={(value as string) ?? ""} onChange={onChange} />;
    case "image":
      return <ImageInput value={(value as string) ?? ""} onChange={onChange} folder={folder} />;
    case "images":
      return <ImageListInput value={(value as string[]) ?? []} onChange={onChange} folder={folder} />;
    case "gallery":
      return <ImageListInput captions value={(value as { url: string; caption: string }[]) ?? []} onChange={onChange} folder={folder} />;
    case "document":
      return <DocumentInput value={(value as { url: string; fileName: string }) ?? { url: "", fileName: "" }} onChange={onChange} folder={folder} />;
    case "strings":
      return <StringsInput value={(value as string[]) ?? []} onChange={onChange} />;
    case "list":
      return (
        <ListInput
          value={(value as Obj[]) ?? []}
          onChange={onChange}
          itemLabel={field.itemLabel}
          titleKey={field.titleKey}
          blank={() => blankItem(field.fields ?? [])}
          render={(item, set) => <Fields fields={field.fields ?? []} value={item} onChange={set} folder={folder} />}
        />
      );
    default:
      return <input type={field.type === "url" ? "url" : "text"} className={inputCls} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

function Fields({ fields, value, onChange, folder }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void; folder: string }) {
  return (
    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.half ? "" : "sm:col-span-2"}>
          {f.type !== "list" && <label className="mb-1.5 block text-xs font-semibold text-ink-500">{f.label}</label>}
          <FieldInput field={f} value={getPath(value, f.key)} onChange={(v) => onChange(setPath(value, f.key, v))} folder={folder} />
          {f.hint && <p className="mt-1.5 text-xs text-ink-400">{f.hint}</p>}
        </div>
      ))}
    </div>
  );
}

/** Renders a whole editor as a stack of titled cards. `folder` is where uploads go in S3. */
export default function SchemaForm<T extends object>({ sections, value, onChange, folder }: {
  sections: Section[]; value: T; onChange: (v: T) => void; folder: string;
}) {
  return (
    <div className="space-y-6">
      {sections.map((s) => (
        <section key={s.title} className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-7">
          <h2 className="text-base font-bold">{s.title}</h2>
          {s.description && <p className="mt-1 text-sm text-ink-500">{s.description}</p>}
          <div className="mt-6">
            <Fields fields={s.fields} value={value as Obj} onChange={(v) => onChange(v as T)} folder={folder} />
          </div>
        </section>
      ))}
    </div>
  );
}
