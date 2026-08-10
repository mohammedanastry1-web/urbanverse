import { create } from "zustand";
import { Notification } from "@/types";

interface NotificationState {
  items: Notification[];
  setAll: (items: Notification[]) => void;
  addOne: (item: Notification) => void;
  markRead: (id: string) => void;
  unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  items: [],
  setAll: (items) => set({ items }),
  addOne: (item) => set({ items: [item, ...get().items] }),
  markRead: (id) => set({ items: get().items.map((n) => (n.id === id ? { ...n, isRead: true } : n)) }),
  unreadCount: () => get().items.filter((n) => !n.isRead).length,
}));
