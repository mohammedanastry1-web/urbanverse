"use client";

import { SideRail } from "@/components/layout/SideRail";
import { TopBar } from "@/components/layout/TopBar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useCityStore } from "@/store/cityStore";
import { useSocket } from "@/hooks/useSocket";

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  const { checking } = useRequireAuth();
  const activeCity = useCityStore((s) => s.activeCity);
  const { connected } = useSocket(activeCity?.id);

  if (checking) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-void text-ink-muted text-sm">
        Loading UrbanVerse…
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-void">
      <SideRail />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar city={activeCity} connected={connected} />
        <main className="flex-1 overflow-y-auto uv-scroll p-6">{children}</main>
      </div>
    </div>
  );
}
