"use client";

import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type LightboxImage = { url: string; caption?: string };

/** Full-screen image viewer with keyboard (←/→/Esc) and button navigation. */
export default function Lightbox({
  images,
  index,
  onChange,
  onClose,
  light = false,
}: {
  images: LightboxImage[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
  light?: boolean;
}) {
  const go = useCallback((d: number) => onChange((index + d + images.length) % images.length), [index, images.length, onChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [go, onClose]);

  // Swipe left/right on touch screens.
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50 && images.length > 1) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  const img = images[index];
  const btn = "grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brass";

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-ink-900/95 animate-fade-up [--ad:0s] [--intro:0s] [animation-duration:.3s]" role="dialog" aria-modal>
      <div className="flex items-center justify-between p-4 text-sm text-white/70 sm:p-6">
        <span>{index + 1} / {images.length}</span>
        <button onClick={onClose} className={btn} aria-label="Close"><X size={20} /></button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4 pb-4 sm:px-20" onClick={onClose} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={img.url}
          src={img.url}
          alt={img.caption || ""}
          onClick={(e) => e.stopPropagation()}
          className={`max-h-[78vh] max-w-full rounded-xl object-contain shadow-2xl animate-fade-up [animation-duration:.4s] ${light ? "bg-white p-4" : ""}`}
        />
        {images.length > 1 && (
          <>
            <button onClick={(e) => { e.stopPropagation(); go(-1); }} className={`${btn} absolute left-3 hidden sm:left-6 sm:grid`} aria-label="Previous">
              <ChevronLeft size={22} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); go(1); }} className={`${btn} absolute right-3 hidden sm:right-6 sm:grid`} aria-label="Next">
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
      {img.caption && <p className="px-4 pb-3 text-center font-display text-lg text-white sm:pb-8 sm:text-xl">{img.caption}</p>}
      {images.length > 1 && (
        <div className="flex justify-center gap-1.5 pb-6 sm:hidden">
          {images.map((_, n) => (
            <span key={n} className={`h-1 rounded-full transition-all ${n === index ? "w-6 bg-white" : "w-1.5 bg-white/30"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
