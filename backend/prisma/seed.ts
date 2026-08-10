/**
 * Seed script — creates a super admin, a demo city, zones, transport lines
 * and an initial metric snapshot so the dashboard has data on first run.
 *
 * Run with: npm run prisma:seed
 */
import { PrismaClient, Role, WeatherCondition } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@12345", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@urbanverse.io" },
    update: {},
    create: {
      email: "admin@urbanverse.io",
      passwordHash,
      name: "UrbanVerse Admin",
      role: Role.SUPER_ADMIN,
    },
  });

  const city = await prisma.city.create({
    data: {
      name: "Neo Harbor",
      country: "Fictionland",
      latitude: 37.7749,
      longitude: -122.4194,
      population: 1_250_000,
      areaKm2: 320.5,
      ownerId: admin.id,
      memberships: {
        create: { userId: admin.id, role: Role.CITY_ADMIN, status: "ACTIVE", joinedAt: new Date() },
      },
      zones: {
        create: [
          { name: "Downtown", latitude: 37.7849, longitude: -122.4094, density: 12000 },
          { name: "Harbor District", latitude: 37.7649, longitude: -122.4294, density: 6500 },
          { name: "Greenfield Suburbs", latitude: 37.7949, longitude: -122.4394, density: 2100 },
        ],
      },
      transportLines: {
        create: [
          {
            name: "Metro Line 1",
            type: "metro",
            routeGeoJson: { type: "LineString", coordinates: [[-122.42, 37.78], [-122.41, 37.79]] },
            onTimePct: 96.4,
            activeUnits: 18,
            ridershipDaily: 240000,
          },
          {
            name: "Bus Route 22",
            type: "bus",
            routeGeoJson: { type: "LineString", coordinates: [[-122.43, 37.77], [-122.40, 37.80]] },
            onTimePct: 89.2,
            activeUnits: 12,
            ridershipDaily: 54000,
          },
        ],
      },
      weatherStates: {
        create: [{ condition: WeatherCondition.CLEAR, temperatureC: 21.5, humidityPct: 55, windKmh: 12 }],
      },
      metricSnapshots: {
        create: [
          {
            trafficCongestionPct: 42,
            avgVehicleSpeedKmh: 38,
            activeVehicles: 15230,
            aqi: 68,
            co2Ppm: 415,
            pm25: 18.4,
            electricityLoadMw: 890,
            electricityCapacityMw: 1200,
            renewablePct: 34,
            waterConsumptionM3: 52000,
            waterReserveLevelPct: 71,
            population: 1_250_000,
          },
        ],
      },
    },
  });

  console.log(`Seed complete. Admin: ${admin.email} / Admin@12345 — City: ${city.name} (${city.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
