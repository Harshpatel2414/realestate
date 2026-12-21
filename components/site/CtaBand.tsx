import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Img from "./Img";
import type { HomeContent } from "@/lib/types";

export default function CtaBand({ cta }: { cta: HomeContent["cta"] }) {
  if (!cta.title) return null;
  return (
    <section className="wrap py-12 sm:py-24">
      <div data-reveal className="relative overflow-hidden rounded-3xl bg-brass-dark px-6 py-12 text-white sm:rounded-[2.5rem] sm:px-16 sm:py-24 lg:py-28">
        <Img src={cta.image} alt="" fill sizes="100vw" className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-r from-brass-dark via-brass-dark/85 to-brass/20" />
        <div className="relative max-w-2xl">
          <h2 className="h-display text-[2rem] sm:text-5xl lg:text-6xl">{cta.title}</h2>
          {cta.text && <p className="mt-4 text-[15px] leading-relaxed text-white/80 sm:mt-6 sm:text-lg">{cta.text}</p>}
          {cta.buttonLabel && (
            <Link href={cta.buttonLink || "/contact"} className="btn-light mt-8 sm:mt-10">
              {cta.buttonLabel} <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
