"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { PulseDot } from "@/components/ui/Badge";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { City } from "@/types";

interface TopBarProps {
  city?: City | null;
  connected: boolean;
}

export function TopBar({ city, connected }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex h-14 items-center justify-between border-b border-void-border bg-void-panel px-6">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-sm font-semibold tracking-tight text-ink">
          {city ? city.name : "UrbanVerse"}
        </h1>
        {city && <span className="text-xs text-ink-faint">{city.country}</span>}
        <PulseDot connected={connected} />
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <button
          onClick={toggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-white/5 hover:text-ink"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
