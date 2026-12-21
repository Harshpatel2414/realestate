"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TemplatesRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/pages");
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
      Redirecting to Pages Manager...
    </div>
  );
}
