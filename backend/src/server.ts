import http from "http";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { initSocketServer } from "./sockets";
import { startSimulationJob, stopSimulationJob } from "./jobs/simulation.job";

async function bootstrap() {
  await connectDatabase();
  logger.info("Database connected");

  const app = createApp();
  const httpServer = http.createServer(app);

  initSocketServer(httpServer);
  logger.info("Socket.IO server initialized");

  startSimulationJob();

  httpServer.listen(env.PORT, () => {
    logger.info(`UrbanVerse API listening on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    stopSimulationJob();
    httpServer.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    // Force-exit if graceful shutdown hangs
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((err) => {
  logger.error("Fatal error during bootstrap", err);
  process.exit(1);
});
