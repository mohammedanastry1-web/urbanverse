import { useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = useAuthStore.getState().accessToken;

  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token && !options.skipAuth ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  // Transparent access-token refresh on 401
  if (res.status === 401 && !options.skipAuth && path !== "/auth/refresh") {
    const refreshed = await api.auth.refresh();
    if (refreshed) {
      return request<T>(path, options);
    }
    useAuthStore.getState().clear();
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(json?.message ?? `Request failed with status ${res.status}`);
  }

  return json.data as T;
}

export const api = {
  auth: {
    register: (body: { name: string; email: string; password: string }) =>
      request<{ accessToken: string; user: { id: string; email: string; role: string } }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      request<{ accessToken: string; user: { id: string; email: string; role: string } }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    refresh: async () => {
      try {
        const data = await request<{ accessToken: string; user: { id: string; email: string; role: string } }>(
          "/auth/refresh",
          { method: "POST", skipAuth: true }
        );
        useAuthStore.getState().setSession(data.accessToken, data.user as never);
        return true;
      } catch {
        return false;
      }
    },
    logout: () => request("/auth/logout", { method: "POST" }),
    me: () => request("/auth/me"),
  },
  cities: {
    list: () => request<import("@/types").City[]>("/cities"),
    get: (id: string) => request<import("@/types").City>(`/cities/${id}`),
    create: (body: Partial<import("@/types").City>) =>
      request<import("@/types").City>("/cities", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Partial<import("@/types").City>) =>
      request<import("@/types").City>(`/cities/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request<void>(`/cities/${id}`, { method: "DELETE" }),
    members: (id: string) => request<unknown[]>(`/cities/${id}/members`),
    invite: (id: string, body: { email: string; role: string }) =>
      request(`/cities/${id}/members`, { method: "POST", body: JSON.stringify(body) }),
  },
  metrics: {
    latest: (cityId: string) => request<import("@/types").MetricSnapshot>(`/cities/${cityId}/metrics/latest`),
    history: (cityId: string, hours = 24) =>
      request<import("@/types").MetricSnapshot[]>(`/cities/${cityId}/metrics/history?hours=${hours}`),
    heatmap: (cityId: string) =>
      request<{ zone: import("@/types").Zone; snapshot: import("@/types").MetricSnapshot | null }[]>(
        `/cities/${cityId}/metrics/heatmap`
      ),
  },
  notifications: {
    mine: (unreadOnly = false) =>
      request<import("@/types").Notification[]>(`/notifications/me${unreadOnly ? "?unread=true" : ""}`),
    markRead: (id: string) => request(`/notifications/${id}/read`, { method: "PATCH" }),
  },
  ai: {
    chat: (body: { message: string; cityId?: string; conversationId?: string }) =>
      request<{ conversationId: string; reply: string }>("/ai/chat", { method: "POST", body: JSON.stringify(body) }),
  },
};
