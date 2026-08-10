"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    api.auth
      .refresh()
      .then((ok) => router.replace(ok ? "/dashboard" : "/login"))
      .catch(() => router.replace("/login"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-void text-sm text-ink-muted">
      Loading UrbanVerse…
    </div>
  );
}
