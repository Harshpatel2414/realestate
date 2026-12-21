import Image from "next/image";

/** The site's logo image if one is set in Settings, otherwise a monogram of the site name. */
export default function Logo({ siteName, logoUrl, size = "md" }: { siteName: string; logoUrl: string; size?: "md" | "lg" }) {
  if (logoUrl) {
    return (
      <Image src={logoUrl} alt={siteName} width={size === "lg" ? 240 : 140} height={size === "lg" ? 80 : 40}
        className={size === "lg" ? "h-16 w-auto sm:h-20" : "h-9 w-auto"} unoptimized />
    );
  }
  return (
    <span className={`grid place-items-center rounded-full border border-current font-display ${
      size === "lg" ? "h-20 w-20 text-4xl sm:h-24 sm:w-24 sm:text-5xl" : "h-10 w-10 text-lg"
    }`}>
      {siteName.charAt(0)}
    </span>
  );
}
