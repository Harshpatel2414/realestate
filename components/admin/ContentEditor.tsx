"use client";

import { useState } from "react";
import SchemaForm from "./SchemaForm";
import SaveBar, { type SaveState } from "./SaveBar";
import { CONTENT_SCHEMAS } from "@/lib/admin-schemas";
import { saveContent } from "@/app/admin/actions";
import type { ContentKey } from "@/lib/types";

export default function ContentEditor({ contentKey, initial }: { contentKey: ContentKey; initial: Record<string, unknown> }) {
  const schema = CONTENT_SCHEMAS[contentKey];
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<SaveState>({ status: "idle" });

  const save = async () => {
    setState({ status: "saving" });
    try {
      const res = await saveContent(contentKey, value);
      if (res.error) return setState({ status: "error", message: res.error });
      setDirty(false);
      setState({ status: "saved" });
    } catch {
      setState({ status: "error", message: "Could not save. Check your connection and try again." });
    }
  };

  return (
    <>
      <SaveBar title={schema.title} subtitle="Changes go live as soon as you save." dirty={dirty} state={state} onSave={save} viewHref={schema.path} />
      <SchemaForm
        sections={schema.sections}
        value={value}
        folder={`content-${contentKey}`}
        onChange={(v) => { setValue(v); setDirty(true); }}
      />
    </>
  );
}
