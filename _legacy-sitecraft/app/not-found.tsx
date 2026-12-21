import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafbfe] px-4 text-center">
      <span className="text-6xl font-extrabold text-indigo-600">404</span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-500">The page you are looking for does not exist or has been moved.</p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-2xl bg-indigo-600 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-indigo-500 transition"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}

