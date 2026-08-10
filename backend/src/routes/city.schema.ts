import { z } from "zod";

export const createCitySchema = z.object({
  name: z.string().min(2).max(100),
  country: z.string().min(2).max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().default("UTC"),
  population: z.number().int().nonnegative().default(0),
  areaKm2: z.number().nonnegative().default(0),
});

export const updateCitySchema = createCitySchema.partial();

export const cityIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(["VIEWER", "ANALYST", "CITY_ADMIN"]),
});
