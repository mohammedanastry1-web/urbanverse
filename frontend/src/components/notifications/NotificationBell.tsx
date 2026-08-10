"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useNotificationStore } from "@/store/notificationStore";
import { api } from "@/lib/api";
import { SeverityBadge } from "@/components/ui/Badge";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { items, setAll, markRead, unreadCount } = useNotificationStore();

  useEffect(() => {
    api.notifications.mine().then(setAll).catch(() => undefined);
  }, [setAll]);

  const handleMarkRead = async (id: string) => {
    markRead(id);
    await api.notifications.markRead(id).catch(() => undefined);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-white/5 hover:text-ink"
        aria-label="Notifications"
      >
        <Bell size={16} />
        {unreadCount() > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-alert px-1 text-[9px] font-medium text-white">
            {unreadCount()}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 rounded-xl border border-void-border bg-void-panel shadow-panel z-50"
          >
            <div className="border-b border-void-border px-4 py-3 text-xs font-medium uppercase tracking-wider text-ink-muted">
              Notifications
            </div>
            <div className="max-h-96 overflow-y-auto uv-scroll">
              {items.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-ink-faint">No notifications yet.</p>
              )}
              {items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleMarkRead(n.id)}
                  className={`block w-full border-b border-void-border/60 px-4 py-3 text-left transition-colors hover:bg-white/5 ${
                    n.isRead ? "opacity-60" : ""
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{n.title}</span>
                    <SeverityBadge severity={n.severity} />
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">{n.message}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
