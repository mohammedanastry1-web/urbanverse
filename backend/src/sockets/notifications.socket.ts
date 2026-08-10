import { Server, Socket } from "socket.io";
import { notificationService } from "../services/notification.service";

export function registerNotificationHandlers(_io: Server, socket: Socket): void {
  socket.on("notifications:markRead", async (notificationId: string) => {
    await notificationService.markRead(notificationId);
    socket.emit("notifications:updated", { id: notificationId, isRead: true });
  });
}
