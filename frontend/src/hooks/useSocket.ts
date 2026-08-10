"use client";

import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import { useAuthStore } from "@/store/authStore";
import { useCityStore } from "@/store/cityStore";
import { useNotificationStore } from "@/store/notificationStore";
import { MetricSnapshot, Notification, WeatherState } from "@/types";

/**
 * Establishes the Socket.IO connection for the currently active city and
 * keeps the Zustand stores in sync with `metrics:update`, `weather:update`,
 * and `notifications:new` events. Returns the live connection status so
 * the UI can show a connected/reconnecting indicator.
 */
export function useSocket(cityId?: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const applyMetricUpdate = useCityStore((s) => s.applyMetricUpdate);
  const applyWeatherUpdate = useCityStore((s) => s.applyWeatherUpdate);
  const addNotification = useNotificationStore((s) => s.addOne);
  const [connected, setConnected] = useState(false);
  const joinedCity = useRef<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    const socket = getSocket(accessToken);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onMetrics = (payload: MetricSnapshot) => applyMetricUpdate(payload);
    const onWeather = (payload: WeatherState) => applyWeatherUpdate(payload);
    const onNotification = (payload: Notification) => addNotification(payload);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("metrics:update", onMetrics);
    socket.on("weather:update", onWeather);
    socket.on("notifications:new", onNotification);

    if (socket.connected) setConnected(true);

    if (cityId && joinedCity.current !== cityId) {
      if (joinedCity.current) socket.emit("city:unsubscribe", joinedCity.current);
      socket.emit("city:subscribe", cityId, (res: { ok: boolean }) => {
        if (res.ok) joinedCity.current = cityId;
      });
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("metrics:update", onMetrics);
      socket.off("weather:update", onWeather);
      socket.off("notifications:new", onNotification);
    };
  }, [accessToken, cityId, applyMetricUpdate, applyWeatherUpdate, addNotification]);

  return { connected };
}
