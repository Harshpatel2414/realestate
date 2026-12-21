"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Layers, ArrowRight, ShieldCheck, Check, Sparkles } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [role, setRole] = useState("client");
  const [email, setEmail] = useState("alex@example.com");
  const [password, setPassword] = useState("••••••••");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mode = new URLSearchParams(window.location.search).get("mode");
      if (mode === "register") setRegister(true);
    }
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const userName = email.split("@")[0];
      const formattedName =
        userName.charAt(0).toUpperCase() + userName.slice(1);
      localStorage.setItem("sitecraft-name", formattedName || "Alex Morgan");
      localStorage.setItem("sitecraft-email", email);
      localStorage.setItem("sitecraft-role", role);
    } catch (err) {
      console.error(err);
    }

    router.push(role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2 selection:bg-indigo-600 selection:text-white">
      {/* Left Branding Showcase Panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0c1222] p-12 lg:flex xl:p-20 text-white">
        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-[400px] w-[400px] rounded-full bg-purple-600/15 blur-[120px]" />

        <Link href="/" className="relative z-10 flex items-center gap-3 group">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Layers size={21} />
          </span>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight text-white">sitecraft</span>
            <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase -mt-1">Creative Studio</span>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300 backdrop-blur-md shadow-2xs">
            <Sparkles size={14} className="text-amber-300" />
            <span>Interactive Workspace</span>
          </div>

          <h1 className="mt-6 text-4xl xl:text-5xl font-extrabold leading-[1.12] tracking-tight text-white">
            Make your next website your best one.
          </h1>

          <p className="mt-5 text-sm xl:text-base leading-relaxed text-slate-300 font-normal">
            Assemble responsive pages visually with drag-and-drop components or jump straight into clean HTML/CSS code.
          </p>

          <div className="mt-9 space-y-3.5 text-xs font-semibold text-slate-300">
            <div className="flex items-center gap-3">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/10 text-emerald-400">
                <Check size={14} />
              </span>
              <span>Visual drag-and-drop builder with modular layout blocks</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/10 text-emerald-400">
                <Check size={14} />
              </span>
              <span>Full HTML/CSS code editor with live split-screen preview</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/10 text-emerald-400">
                <Check size={14} />
              </span>
              <span>Instant custom subdomain deployment & visitor analytics</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500 font-medium">
          © 2026 SiteCraft. Designed for creators, builders & developers.
        </p>
      </section>

      {/* Right Login / Register Form Panel */}
      <section className="flex items-center justify-center px-6 py-12 sm:px-12 md:px-16 lg:px-20 bg-[#fafbfe]">
        <div className="w-full max-w-md">
          {/* Mobile Brand Link */}
          <Link href="/" className="mb-10 flex items-center gap-2.5 text-lg font-bold lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-2xs">
              <Layers size={19} />
            </span>
            <span className="font-extrabold text-slate-900 tracking-tight">sitecraft</span>
          </Link>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-indigo-600">
              {register ? "Create an account" : "Welcome back"}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              {register ? "Start building today" : "Sign in to workspace"}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
              {register
                ? "Enter your details below to create your free workspace."
                : "Choose your workspace role to enter your dashboard."}
            </p>
          </div>

          <form onSubmit={submit} className="mt-8">
            {/* Role Switcher */}
            <label className="block text-xs font-bold text-slate-700">Continue workspace as</label>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {[
                { id: "client", label: "Client Workspace" },
                { id: "admin", label: "Admin Demo" },
              ].map((x) => (
                <button
                  type="button"
                  key={x.id}
                  onClick={() => setRole(x.id)}
                  className={`rounded-2xl border px-4 py-3 text-xs font-bold transition ${
                    role === x.id
                      ? "border-indigo-600 bg-indigo-50/90 text-indigo-700 shadow-2xs ring-1 ring-indigo-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>

            {/* Email Address */}
            <div className="mt-5">
              <label className="block text-xs font-bold text-slate-700">Email Address</label>
              <input
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                type="email"
                required
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 shadow-2xs"
                placeholder="Enter password"
              />
            </div>

            {error && <p className="mt-2.5 text-xs font-bold text-rose-600">{error}</p>}

            {/* Submit Button */}
            <button
              type="submit"
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 active:scale-95 transition"
            >
              {register ? "Create your workspace" : "Sign in to workspace"}
              <ArrowRight size={16} />
            </button>

            {/* Mode Switcher */}
            <p className="mt-6 text-center text-xs text-slate-500">
              {register ? "Already have a workspace?" : "New to SiteCraft?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setRegister(!register);
                  setError("");
                }}
                className="font-bold text-indigo-600 hover:underline"
              >
                {register ? "Sign in" : "Create an account"}
              </button>
            </p>

            <div className="mt-8 flex items-start gap-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4 text-[11px] leading-relaxed text-amber-900 shadow-2xs">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-amber-600" />
              <span>
                Interactive demo authentication is active. Custom sites and drafts are automatically persisted locally in your browser.
              </span>
            </div>

            <Link
              href="/"
              className="mt-8 block text-center text-xs font-semibold text-slate-400 hover:text-indigo-600 transition"
            >
              ← Back to public homepage
            </Link>
          </form>
        </div>
      </section>
    </main>
  );
}
