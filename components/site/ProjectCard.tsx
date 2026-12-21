import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import Img from "./Img";
import { STATUS_LABEL, type Project } from "@/lib/types";

export const statusPill: Record<Project["status"], string> = {
  ongoing: "bg-brass text-white",
  upcoming: "bg-coral text-white",
  completed: "bg-white text-ink",
};

export default function ProjectCard({ project, delay = 0 }: { project: Project; delay?: number }) {
  const p = project;
  return (
    <Link href={`/projects/${p.slug}`} data-reveal style={{ ["--d" as string]: `${delay}ms` }} className="group block rounded-3xl transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,37,48,.55)] sm:rounded-[1.75rem]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-paper-3 sm:rounded-[1.75rem]">
        <Img
          src={p.coverImage}
          alt={p.title}
          fill
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          className="object-cover transition duration-[1.2s] ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/15 to-transparent" />
        <span className={`pill absolute left-4 top-4 sm:left-5 sm:top-5 ${statusPill[p.status]}`}>{STATUS_LABEL[p.status]}</span>
        <span className="absolute right-4 top-4 grid h-10 w-10 sm:right-5 sm:top-5 sm:h-11 sm:w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition duration-500 group-hover:rotate-45 group-hover:bg-coral">
          <ArrowUpRight size={18} />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 sm:text-xs">
            <MapPin size={13} /> {[p.location, p.city].filter(Boolean).join(", ")}
          </p>
          <h3 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">{p.title}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/20 pt-3 text-[13px] text-white/85 sm:mt-4 sm:gap-x-4 sm:pt-4 sm:text-sm">
            {p.configurations && <span>{p.configurations}</span>}
            {p.configurations && p.price && <span className="h-1 w-1 rounded-full bg-brass-light" />}
            {p.price && <span>{p.price}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
