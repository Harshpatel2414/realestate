export default function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  dark = false,
}: { eyebrow?: string; title: string; text?: string; align?: "left" | "center"; dark?: boolean }) {
  return (
    <div data-reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <p className={`eyebrow ${dark ? "!text-brass-light" : ""}`}>{eyebrow}</p>}
      <h2 className={`h-section mt-3 sm:mt-5 ${dark ? "text-white" : ""}`}>{title}</h2>
      {text && <p className={`mt-4 sm:mt-5 ${dark ? "leading-relaxed text-white/65 sm:text-lg" : "lead"}`}>{text}</p>}
    </div>
  );
}
