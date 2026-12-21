"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import Img from "./Img";
import Lightbox from "./Lightbox";

// Repeating bento pattern: one large tile, then smaller ones.
// Phones: a 2-column grid led by one wide tile.
const SPANS = ["col-span-2 row-span-2", "", "", "sm:row-span-2", "", "col-span-2", ""];

export default function Gallery({ images }: { images: { url: string; caption: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid grid-flow-dense auto-rows-[130px] grid-cols-2 gap-2.5 sm:auto-rows-[220px] sm:grid-cols-3 sm:gap-4 lg:auto-rows-[260px] lg:grid-cols-4">
        {images.map((img, i) => (
          <button
            key={img.url + i}
            onClick={() => setOpen(i)}
            data-reveal
            style={{ ["--d" as string]: `${(i % 4) * 80}ms` }}
            className={`group relative overflow-hidden rounded-2xl bg-paper-3 text-left sm:rounded-3xl ${SPANS[i % SPANS.length]}`}
          >
            <Img src={img.url} alt={img.caption || "Project image"} fill sizes="(min-width:1024px) 40vw, (min-width:640px) 50vw, 60vw" className="object-cover transition duration-[1.2s] group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
            <span className="absolute right-4 top-4 grid h-10 w-10 scale-75 place-items-center rounded-full bg-white text-ink opacity-0 transition duration-500 group-hover:scale-100 group-hover:opacity-100">
              <Maximize2 size={16} />
            </span>
            {img.caption && (
              <span className="absolute bottom-4 left-5 translate-y-2 font-display text-lg text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {img.caption}
              </span>
            )}
          </button>
        ))}
      </div>
      {open !== null && <Lightbox images={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
