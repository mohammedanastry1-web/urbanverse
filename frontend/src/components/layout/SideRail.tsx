"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { LayoutDashboard, MapPinned, Settings, ShieldCheck, Building2 } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cities", label: "Cities", icon: Building2 },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function SideRail() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-16 flex-col items-center gap-6 border-r border-void-border bg-void-rail py-5">
      <Link href="/dashboard" className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal/15 text-signal">
        <MapPinned size={18} />
      </Link>
      <nav className="flex flex-col gap-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={clsx(
                "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                active ? "bg-signal/15 text-signal" : "text-ink-muted hover:bg-white/5 hover:text-ink"
              )}
            >
              <Icon size={18} />
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
