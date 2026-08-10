import { prisma } from "../config/database";
import { metricsService } from "../services/metrics.service";
import { getIO } from "../sockets";
import { logger } from "../config/logger";
import { checkThresholdsAndNotify } from "../ai/insightEngine";
import { WeatherCondition } from "@prisma/client";

/** Clamp a value between min/max. */
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Random walk: nudges a value up/down within [min,max] by up to `maxDelta`. */
function randomWalk(current: number, maxDelta: number, min: number, max: number): number {
  const delta = (Math.random() * 2 - 1) * maxDelta;
  return clamp(current + delta, min, max);
}

const WEATHER_CONDITIONS: WeatherCondition[] = ["CLEAR", "CLOUDY", "RAIN", "STORM", "FOG", "HEATWAVE"];

/**
 * Advances the simulation for a single city by one tick:
 * - Reads the last snapshot (or seeds sensible defaults)
 * - Computes new plausible metric values (correlated where it matters,
 *   e.g. rain increases congestion and drops avg speed; heatwave spikes electricity load)
 * - Persists the snapshot and broadcasts it over Socket.IO
 * - Delegates to the AI insight engine for threshold-based alerts
 */
export async function tickCity(cityId: string): Promise<void> {
  const [last, weather, city] = await Promise.all([
    metricsService.latest(cityId),
    prisma.weatherState.findFirst({ where: { cityId }, orderBy: { timestamp: "desc" } }),
    prisma.city.findUnique({ where: { id: cityId } }),
  ]);

  if (!city) return;

  // Occasionally shift the weather condition
  let condition = weather?.condition ?? "CLEAR";
  if (Math.random() < 0.05) {
    condition = WEATHER_CONDITIONS[Math.floor(Math.random() * WEATHER_CONDITIONS.length)];
  }
  const temperatureC = randomWalk(weather?.temperatureC ?? 20, 1.5, -10, 45);
  const humidityPct = randomWalk(weather?.humidityPct ?? 50, 3, 10, 100);
  const windKmh = randomWalk(weather?.windKmh ?? 10, 2, 0, 90);

  const weatherPenalty = condition === "RAIN" || condition === "STORM" ? 1.4 : condition === "FOG" ? 1.15 : 1;
  const heatLoadFactor = condition === "HEATWAVE" ? 1.35 : 1;

  const base = last ?? {
    trafficCongestionPct: 35,
    avgVehicleSpeedKmh: 42,
    activeVehicles: 10000,
    aqi: 55,
    co2Ppm: 410,
    pm25: 14,
    electricityLoadMw: 700,
    electricityCapacityMw: 1200,
    renewablePct: 30,
    waterConsumptionM3: 45000,
    waterReserveLevelPct: 75,
    population: city.population,
  };

  const trafficCongestionPct = clamp(randomWalk(base.trafficCongestionPct, 4, 5, 98) * weatherPenalty, 0, 100);
  const avgVehicleSpeedKmh = clamp(randomWalk(base.avgVehicleSpeedKmh, 3, 5, 100) / weatherPenalty, 5, 100);
  const activeVehicles = Math.round(randomWalk(base.activeVehicles, 300, 500, 200000));

  const aqi = Math.round(clamp(randomWalk(base.aqi, 5, 10, 400) * (1 + trafficCongestionPct / 300), 0, 500));
  const co2Ppm = clamp(randomWalk(base.co2Ppm, 2, 380, 550), 380, 600);
  const pm25 = clamp(randomWalk(base.pm25, 1.5, 2, 200), 0, 300);

  const electricityLoadMw = clamp(randomWalk(base.electricityLoadMw, 30, 100, 5000) * heatLoadFactor, 0, base.electricityCapacityMw * 1.1);
  const renewablePct = clamp(randomWalk(base.renewablePct, 1.5, 0, 100), 0, 100);

  const waterConsumptionM3 = clamp(randomWalk(base.waterConsumptionM3, 800, 1000, 500000) * heatLoadFactor, 0, 1_000_000);
  const waterReserveLevelPct = clamp(base.waterReserveLevelPct - waterConsumptionM3 / 5_000_000 + Math.random() * 0.3, 0, 100);

  // Population grows very slowly, small chance of a bigger jump (migration event)
  const populationDelta = Math.random() < 0.02 ? Math.round(city.population * 0.001) : Math.round(Math.random() * 5);
  const population = base.population + populationDelta;

  const [snapshot] = await Promise.all([
    metricsService.recordSnapshot({
      cityId,
      trafficCongestionPct,
      avgVehicleSpeedKmh,
      activeVehicles,
      aqi,
      co2Ppm,
      pm25,
      electricityLoadMw,
      electricityCapacityMw: base.electricityCapacityMw,
      renewablePct,
      waterConsumptionM3,
      waterReserveLevelPct,
      population,
    }),
    prisma.weatherState.create({ data: { cityId, condition, temperatureC, humidityPct, windKmh } }),
    prisma.city.update({ where: { id: cityId }, data: { population } }),
  ]);

  getIO().to(`city:${cityId}`).emit("metrics:update", snapshot);
  getIO().to(`city:${cityId}`).emit("weather:update", { condition, temperatureC, humidityPct, windKmh, timestamp: new Date() });

  // Fire-and-forget: AI checks for threshold breaches and raises notifications
  checkThresholdsAndNotify(cityId, snapshot).catch((err) =>
    logger.error("AI insight check failed", { error: (err as Error).message })
  );
}

export async function tickAllActiveCities(): Promise<void> {
  const cities = await prisma.city.findMany({ where: { isSimulated: true }, select: { id: true } });
  await Promise.all(cities.map((c) => tickCity(c.id).catch((e) => logger.error(`Tick failed for city ${c.id}`, e))));
}
