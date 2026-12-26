"use client";

import { useEffect, useState } from "react";
import {
  Car,
  Wind,
  Zap,
  Droplets,
  Users,
  CloudSun,
  Gauge,
} from "lucide-react";
import { api } from "@/lib/api";
import { useCityStore } from "@/store/cityStore";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { LiveLineChart } from "@/components/charts/LiveLineChart";
import { CityMap } from "@/components/map/CityMap";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { CityCopilot } from "@/components/dashboard/CityCopilot";
import { Zone } from "@/types";

export default function CityDetailPage({ params }: { params: { id: string } }) {
  const { activeCity, setActiveCity, latestMetric, history, setHistory, weather } = useCityStore();
  const [heatmap, setHeatmap] = useState<{ zone: Zone; snapshot: { aqi?: number } | null }[]>([]);

  const [error, setError] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [attempt, retry] = useState(0);
  const [ready, setReady] = useState("");

  useEffect(() => {
    let cancelled = false;
    const id = params.id;
    setReady("");
    setError(false);
    setMapError(false);
    setHeatmap([]);
    Promise.all([api.cities.get(id), api.metrics.history(id, 6)])
      .then(([city, rows]) => {
        if (cancelled) return;
        const current = useCityStore.getState();
        const live = current.activeCity?.id === id ? current.history : [];
        const unique = new Map([...rows, ...live].filter(row => row.cityId === id).map(row => [row.id, row]));
        setActiveCity(city);
        setHistory(Array.from(unique.values()).sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)));
        setReady(id);
      })
      .catch(() => { if (!cancelled) setError(true); });
    api.metrics.heatmap(id)
      .then(rows => { if (!cancelled) setHeatmap(rows); })
      .catch(() => { if (!cancelled) setMapError(true); });
    return () => { cancelled = true; };
  }, [params.id, attempt, setActiveCity, setHistory]);

  if (error) {
    return <p role="alert">Could not load city data. <button className="text-signal underline" onClick={() => retry(n => n + 1)}>Try again</button></p>;
  }
  if (!activeCity || activeCity.id !== params.id || ready !== params.id) {
    return <p role="status" className="text-sm text-ink-muted">Loading city…</p>;
  }

  const m = latestMetric;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{activeCity.name}</h1>
        <a href="/scenario.html" target="_blank" rel="noopener" className="text-signal hover:underline">Explore Neo Harbor demo ↗</a>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard
          label="Traffic congestion"
          value={m ? m.trafficCongestionPct.toFixed(0) : "—"}
          unit="%"
          icon={Car}
          accent="power"
          subtext={m ? `${m.avgVehicleSpeedKmh.toFixed(0)} km/h avg speed` : undefined}
        />
        <MetricCard
          label="Air quality (AQI)"
          value={m ? m.aqi.toString() : "—"}
          icon={Wind}
          accent={m && m.aqi > 150 ? "alert" : "signal"}
          subtext={m ? `PM2.5 ${m.pm25.toFixed(1)} µg/m³` : undefined}
        />
        <MetricCard
          label="Electricity load"
          value={m ? m.electricityLoadMw.toFixed(0) : "—"}
          unit="MW"
          icon={Zap}
          accent="power"
          subtext={m ? `${m.renewablePct.toFixed(0)}% renewable` : undefined}
        />
        <MetricCard
          label="Water consumption"
          value={m ? (m.waterConsumptionM3 / 1000).toFixed(1) : "—"}
          unit="k m³"
          icon={Droplets}
          accent="signal"
          subtext={m ? `${m.waterReserveLevelPct.toFixed(0)}% reserves` : undefined}
        />
        <MetricCard
          label="Population"
          value={m ? m.population.toLocaleString() : "—"}
          icon={Users}
          accent="signal"
        />
        <MetricCard
          label="Weather"
          value={weather ? `${weather.temperatureC.toFixed(0)}°` : "—"}
          unit="C"
          icon={CloudSun}
          accent="power"
          subtext={weather?.condition}
        />
        <MetricCard
          label="Active vehicles"
          value={m ? m.activeVehicles.toLocaleString() : "—"}
          icon={Car}
          accent="signal"
        />
        <MetricCard label="Grid utilization"
          value={m && m.electricityCapacityMw > 0 ? (100 * m.electricityLoadMw / m.electricityCapacityMw).toFixed(0) : "—"}
          unit="%" icon={Gauge}
          accent={m && m.electricityCapacityMw > 0 && m.electricityLoadMw >= m.electricityCapacityMw ? "alert" : "signal"}
          subtext="Load as a share of capacity" />
      </div>

      <div className="skyline-divider" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 h-[420px]">
          <CardHeader>
            <span className="text-sm font-medium text-ink">{mapError ? "City map · Pollution data unavailable" : "City map & pollution heatmap"}</span>
          </CardHeader>
          <div className="h-[calc(100%-49px)] p-2">
            <CityMap city={activeCity} zoneHeatmap={heatmap} />
          </div>
        </Card>

        <Card>
          <CardHeader>
            <span className="text-sm font-medium text-ink">City Copilot</span>
          </CardHeader>
          <CardBody className="h-[371px] p-0">
            <CityCopilot cityId={activeCity.id} />
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><span className="text-sm text-ink">Traffic trend</span></CardHeader>
          <CardBody><LiveLineChart history={history} field="trafficCongestionPct" label="Congestion %" color="#F2A93B" /></CardBody>
        </Card>
        <Card>
          <CardHeader><span className="text-sm text-ink">Air quality trend</span></CardHeader>
          <CardBody><LiveLineChart history={history} field="aqi" label="AQI" color="#E8564F" /></CardBody>
        </Card>
        <Card>
          <CardHeader><span className="text-sm text-ink">Electricity load trend</span></CardHeader>
          <CardBody><LiveLineChart history={history} field="electricityLoadMw" label="MW" color="#35C4C9" /></CardBody>
        </Card>
      </div>
    </div>
  );
}
