import { MetricSnapshot } from "@prisma/client";
import { generateText } from "./geminiClient";
import { notificationService } from "../services/notification.service";

interface Threshold {
  category: "TRAFFIC" | "POLLUTION" | "ELECTRICITY" | "WATER";
  severity: "WARNING" | "CRITICAL";
  test: (s: MetricSnapshot) => boolean;
  title: string;
  promptFor: (s: MetricSnapshot) => string;
}

const THRESHOLDS: Threshold[] = [
  {
    category: "TRAFFIC",
    severity: "CRITICAL",
    test: (s) => s.trafficCongestionPct > 85,
    title: "Severe traffic congestion",
    promptFor: (s) =>
      `City traffic congestion just reached ${s.trafficCongestionPct.toFixed(1)}% with average speeds of ${s.avgVehicleSpeedKmh.toFixed(1)} km/h. In two concise sentences, explain the likely cause and one actionable mitigation for city planners.`,
  },
  {
    category: "POLLUTION",
    severity: "CRITICAL",
    test: (s) => s.aqi > 200,
    title: "Hazardous air quality",
    promptFor: (s) =>
      `The Air Quality Index has spiked to ${s.aqi} (PM2.5: ${s.pm25.toFixed(1)} µg/m³, CO2: ${s.co2Ppm.toFixed(0)} ppm). In two concise sentences, explain the health risk and one immediate recommended action for authorities.`,
  },
  {
    category: "ELECTRICITY",
    severity: "WARNING",
    test: (s) => s.electricityLoadMw / s.electricityCapacityMw > 0.9,
    title: "Electricity grid near capacity",
    promptFor: (s) =>
      `Electricity load is at ${((s.electricityLoadMw / s.electricityCapacityMw) * 100).toFixed(1)}% of grid capacity (renewables at ${s.renewablePct.toFixed(1)}%). In two concise sentences, explain the risk of blackout and one load-balancing recommendation.`,
  },
  {
    category: "WATER",
    severity: "WARNING",
    test: (s) => s.waterReserveLevelPct < 20,
    title: "Low water reserves",
    promptFor: (s) =>
      `City water reserves have dropped to ${s.waterReserveLevelPct.toFixed(1)}% with consumption at ${s.waterConsumptionM3.toFixed(0)} m³. In two concise sentences, explain the risk and one conservation measure to recommend.`,
  },
];

/**
 * Runs after every simulation tick. Checks the new snapshot against known
 * thresholds; for any breach, asks Gemini for a short explanation and
 * persists + broadcasts it as a Notification.
 */
export async function checkThresholdsAndNotify(cityId: string, snapshot: MetricSnapshot): Promise<void> {
  const breaches = THRESHOLDS.filter((t) => t.test(snapshot));

  for (const breach of breaches) {
    const explanation = await generateText(
      breach.promptFor(snapshot),
      "You are an urban infrastructure analyst embedded in a city-simulation dashboard. Be factual, concise, and avoid alarmism."
    );

    await notificationService.create({
      cityId,
      category: breach.category,
      severity: breach.severity,
      title: breach.title,
      message: explanation,
      metadata: { snapshotId: snapshot.id },
    });
  }
}
