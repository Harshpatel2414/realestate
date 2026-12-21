import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] items-center bg-gradient-to-br from-white via-paper to-paper-2">
      <div className="wrap pt-24">
        <p className="eyebrow">404</p>
        <h1 className="h-display mt-6 text-6xl sm:text-8xl">Page not found</h1>
        <p className="mt-6 max-w-lg text-lg text-ink-500">The page you are looking for may have moved, or the project is no longer listed.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="btn-brass">Back to home</Link>
          <Link href="/projects" className="btn-outline">Browse projects</Link>
        </div>
      </div>
    </section>
  );
}
