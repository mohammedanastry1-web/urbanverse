import { prisma } from "../config/database";

export interface MetricInput {
  cityId: string;
  zoneId?: string;
  trafficCongestionPct: number;
  avgVehicleSpeedKmh: number;
  activeVehicles: number;
  aqi: number;
  co2Ppm: number;
  pm25: number;
  electricityLoadMw: number;
  electricityCapacityMw: number;
  renewablePct: number;
  waterConsumptionM3: number;
  waterReserveLevelPct: number;
  population: number;
}

export const metricsService = {
  async recordSnapshot(input: MetricInput) {
    return prisma.metricSnapshot.create({ data: input });
  },

  async latest(cityId: string) {
    return prisma.metricSnapshot.findFirst({
      where: { cityId, zoneId: null },
      orderBy: { timestamp: "desc" },
    });
  },

  async history(cityId: string, hours = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    return prisma.metricSnapshot.findMany({
      where: { cityId, zoneId: null, timestamp: { gte: since } },
      orderBy: { timestamp: "asc" },
    });
  },

  /** Latest snapshot per zone — powers the heatmap layer. */
  async zoneHeatmap(cityId: string) {
    const zones = await prisma.zone.findMany({ where: { cityId } });
    const snapshots = await Promise.all(
      zones.map((zone) =>
        prisma.metricSnapshot.findFirst({ where: { zoneId: zone.id }, orderBy: { timestamp: "desc" } })
      )
    );
    return zones.map((zone, i) => ({ zone, snapshot: snapshots[i] }));
  },
};
