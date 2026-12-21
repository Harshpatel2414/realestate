"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import Img from "./Img";
import Lightbox from "./Lightbox";

/** Opens the project's photos in the lightbox: a thumbnail panel (desktop hero) or a plain button. */
export default function PhotosButton({ images, variant }: { images: { url: string; caption: string }[]; variant: "panel" | "button" }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;

  return (
    <>
      {variant === "panel" ? (
        <button onClick={() => setOpen(0)} className="group w-80 rounded-[1.75rem] border border-white/20 bg-white/10 p-3 text-left backdrop-blur-md transition hover:bg-white/15">
          <div className="grid grid-cols-3 gap-2">
            {images.slice(0, 3).map((img, i) => (
              <div key={img.url + i} className="relative aspect-square overflow-hidden rounded-2xl">
                <Img src={img.url} alt="" fill sizes="100px" className="object-cover transition duration-700 group-hover:scale-110" />
              </div>
            ))}
          </div>
          <span className="flex items-center justify-between px-2 pb-1 pt-3 text-sm font-semibold">
            View all {images.length} photos <Images size={17} className="text-brass-light" />
          </span>
        </button>
      ) : (
        <button onClick={() => setOpen(0)} className="btn-ghost-light">
          <Images size={16} /> Photos ({images.length})
        </button>
      )}
      {open !== null && <Lightbox images={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
