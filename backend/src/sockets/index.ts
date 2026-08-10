import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { env } from "../config/env";
import { verifyAccessToken } from "../utils/token";
import { logger } from "../config/logger";
import { registerMetricsHandlers } from "./metrics.socket";
import { registerNotificationHandlers } from "./notifications.socket";

let io: Server | undefined;

export function initSocketServer(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: { origin: env.CLIENT_URL, credentials: true },
    path: "/socket.io",
  });

  // Authenticate socket connections using the same JWT access token as REST
  io.use((socket: Socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization as string | undefined)?.replace("Bearer ", "");

      if (!token) return next(new Error("Authentication required"));

      const payload = verifyAccessToken(token);
      socket.data.user = { id: payload.sub, email: payload.email, role: payload.role };
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    logger.info(`Socket connected: ${socket.id} (user ${socket.data.user?.id})`);

    // Every user gets a personal room for targeted notifications
    socket.join(`user:${socket.data.user.id}`);

    registerMetricsHandlers(io!, socket);
    registerNotificationHandlers(io!, socket);

    socket.on("disconnect", () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) throw new Error("Socket.IO server has not been initialized yet");
  return io;
}
