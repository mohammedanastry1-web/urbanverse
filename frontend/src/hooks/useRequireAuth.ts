"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { api } from "@/lib/api";

/**
 * Client-side auth guard for dashboard routes. Attempts a silent refresh
 * on mount (in case of a full page reload with only the httpOnly refresh
 * cookie present), then redirects to /login if no session can be established.
 */
export function useRequireAuth() {
  const router = useRouter();
  const { accessToken, user } = useAuthStore();
  const [checking, setChecking] = useState(!accessToken);

  useEffect(() => {
    if (accessToken) {
      setChecking(false);
      return;
    }
    api.auth
      .refresh()
      .then((ok) => {
        if (!ok) router.replace("/login");
      })
      .finally(() => setChecking(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { checking, user };
}
