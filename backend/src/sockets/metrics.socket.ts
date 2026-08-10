import { Server, Socket } from "socket.io";
import { prisma } from "../config/database";

/**
 * Clients join `city:<id>` rooms to receive `metrics:update`, `weather:update`,
 * and `transport:update` events emitted by the simulation engine.
 */
export function registerMetricsHandlers(_io: Server, socket: Socket): void {
  socket.on("city:subscribe", async (cityId: string, ack?: (res: { ok: boolean; error?: string }) => void) => {
    // Verify the user actually has access to this city before allowing the join
    const membership =
      socket.data.user.role === "SUPER_ADMIN"
        ? true
        : await prisma.cityMembership.findUnique({
            where: { userId_cityId: { userId: socket.data.user.id, cityId } },
          });

    if (!membership) {
      ack?.({ ok: false, error: "Access denied for this city" });
      return;
    }

    socket.join(`city:${cityId}`);
    ack?.({ ok: true });
  });

  socket.on("city:unsubscribe", (cityId: string) => {
    socket.leave(`city:${cityId}`);
  });
}
