import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import Img from "@/components/site/Img";
import { getContent } from "@/lib/data";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, home] = await Promise.all([searchParams, getContent("home")]);
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Img src={home.hero.images[0] ?? ""} alt="" fill sizes="50vw" className="object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="eyebrow !text-brass-light">Content studio</p>
          <p className="h-display mt-5 text-5xl">Manage your website. Every change goes live instantly.</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-paper px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-4xl">Welcome back</h1>
          <p className="mt-2 text-ink-500">Sign in to the admin panel.</p>
          <LoginForm next={next ?? ""} />
        </div>
      </div>
    </div>
  );
}
