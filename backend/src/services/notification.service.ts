import { NotificationCategory, NotificationSeverity } from "@prisma/client";
import { prisma } from "../config/database";
import { getIO } from "../sockets";

export const notificationService = {
  async create(params: {
    cityId?: string;
    userId?: string;
    category: NotificationCategory;
    severity: NotificationSeverity;
    title: string;
    message: string;
    metadata?: Record<string, unknown>;
  }) {
    const notification = await prisma.notification.create({ data: params });

    // Push in real time to whoever is subscribed to this city's room
    if (params.cityId) {
      getIO().to(`city:${params.cityId}`).emit("notifications:new", notification);
    }
    if (params.userId) {
      getIO().to(`user:${params.userId}`).emit("notifications:new", notification);
    }

    return notification;
  },

  async listForUser(userId: string, unreadOnly = false) {
    return prisma.notification.findMany({
      where: { userId, ...(unreadOnly ? { isRead: false } : {}) },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },

  async listForCity(cityId: string) {
    return prisma.notification.findMany({
      where: { cityId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },

  async markRead(notificationId: string) {
    return prisma.notification.update({ where: { id: notificationId }, data: { isRead: true } });
  },
};
