import { env } from "../config/env";
import { logger } from "../config/logger";
import { tickAllActiveCities } from "../simulation/engine";

let intervalHandle: NodeJS.Timeout | undefined;

/**
 * Runs the digital-twin simulation tick on a fixed interval (default 5s,
 * configurable via SIMULATION_TICK_MS). Using setInterval rather than
 * node-cron here since sub-minute granularity is needed for "real-time" feel.
 */
export function startSimulationJob(): void {
  if (intervalHandle) return;
  logger.info(`Starting simulation engine — tick every ${env.SIMULATION_TICK_MS}ms`);
  intervalHandle = setInterval(() => {
    tickAllActiveCities().catch((err) => logger.error("Simulation tick failed", err));
  }, env.SIMULATION_TICK_MS);
}

export function stopSimulationJob(): void {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = undefined;
  }
}
