import { prisma } from "../config/database";
import { ApiError } from "../utils/ApiError";

export const cityService = {
  async listForUser(userId: string, globalRole: string) {
    if (globalRole === "SUPER_ADMIN") {
      return prisma.city.findMany({ orderBy: { createdAt: "desc" } });
    }
    return prisma.city.findMany({
      where: { memberships: { some: { userId, status: "ACTIVE" } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async getById(cityId: string) {
    const city = await prisma.city.findUnique({
      where: { id: cityId },
      include: { zones: true, transportLines: true, weatherStates: { orderBy: { timestamp: "desc" }, take: 1 } },
    });
    if (!city) throw ApiError.notFound("City not found");
    return city;
  },

  async create(ownerId: string, data: {
    name: string; country: string; latitude: number; longitude: number;
    timezone?: string; population?: number; areaKm2?: number;
  }) {
    return prisma.city.create({
      data: {
        ...data,
        ownerId,
        memberships: { create: { userId: ownerId, role: "CITY_ADMIN", status: "ACTIVE", joinedAt: new Date() } },
      },
    });
  },

  async update(cityId: string, data: Partial<{
    name: string; country: string; latitude: number; longitude: number;
    timezone: string; population: number; areaKm2: number; isSimulated: boolean;
  }>) {
    await this.getById(cityId);
    return prisma.city.update({ where: { id: cityId }, data });
  },

  async remove(cityId: string) {
    await this.getById(cityId);
    await prisma.city.delete({ where: { id: cityId } });
  },

  async inviteMember(cityId: string, email: string, role: "VIEWER" | "ANALYST" | "CITY_ADMIN") {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw ApiError.notFound("No user found with that email");

    return prisma.cityMembership.upsert({
      where: { userId_cityId: { userId: user.id, cityId } },
      update: { role, status: "ACTIVE" },
      create: { userId: user.id, cityId, role, status: "ACTIVE", joinedAt: new Date() },
    });
  },

  async listMembers(cityId: string) {
    return prisma.cityMembership.findMany({
      where: { cityId },
      include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });
  },
};
