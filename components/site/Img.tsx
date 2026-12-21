import Image, { type ImageProps } from "next/image";

/** next/image that copes with empty sources and SVGs (which the optimizer won't process). */
export default function Img({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src: string }) {
  if (!src) return <div className={`bg-paper-3 ${rest.fill ? "absolute inset-0" : ""} ${rest.className ?? ""}`} aria-hidden />;
  return <Image src={src} alt={alt} unoptimized={src.endsWith(".svg")} {...rest} />;
}
