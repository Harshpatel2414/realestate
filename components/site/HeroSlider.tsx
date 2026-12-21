"use client";

import { useEffect, useState } from "react";
import Img from "./Img";

/** Cross-fading full-bleed background images. */
export default function HeroSlider({ images, interval = 6500 }: { images: string[]; interval?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % images.length), interval);
    return () => clearInterval(t);
  }, [images.length, interval]);

  return (
    <div className="absolute inset-0">
      {images.map((src, n) => (
        <div
          key={src + n}
          className={`absolute inset-0 transition-opacity duration-[1.6s] ease-in-out ${n === i ? "opacity-100" : "opacity-0"}`}
        >
          <Img
            src={src}
            alt=""
            fill
            priority={n === 0}
            sizes="100vw"
            className={`object-cover ${n === i ? "animate-ken-burns" : ""}`}
          />
        </div>
      ))}
      {images.length > 1 && (
        <div className="absolute bottom-16 right-5 z-10 flex gap-2 sm:bottom-24 sm:right-8 lg:right-12">
          {images.map((_, n) => (
            <button
              key={n}
              onClick={() => setI(n)}
              aria-label={`Show image ${n + 1}`}
              className={`h-1 rounded-full transition-all duration-500 ${n === i ? "w-10 bg-white" : "w-5 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
