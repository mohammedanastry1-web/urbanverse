import { NextFunction, Request, Response } from "express";
import { Role } from "@prisma/client";
import { ApiError } from "../utils/ApiError";
import { prisma } from "../config/database";

/**
 * Role hierarchy — higher index = more privileges.
 * Used so e.g. requireRole(CITY_ADMIN) also allows SUPER_ADMIN.
 */
const ROLE_RANK: Record<Role, number> = {
  VIEWER: 0,
  ANALYST: 1,
  CITY_ADMIN: 2,
  SUPER_ADMIN: 3,
};

/** Restricts access based on the user's global role (e.g. platform-level admin routes). */
export function requireGlobalRole(minRole: Role) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) throw ApiError.unauthorized();
    const userRank = ROLE_RANK[req.user.role as Role] ?? -1;
    if (userRank < ROLE_RANK[minRole]) {
      throw ApiError.forbidden(`Requires role ${minRole} or higher`);
    }
    next();
  };
}

/**
 * Restricts access based on the user's role scoped to a specific city
 * (via CityMembership), looking up `req.params.cityId`.
 * SUPER_ADMIN always passes.
 */
export function requireCityRole(minRole: Role) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    if (req.user.role === "SUPER_ADMIN") {
      return next();
    }

    const cityId = req.params.cityId ?? req.params.id;
    if (!cityId) throw ApiError.badRequest("cityId parameter is required for this route");

    const membership = await prisma.cityMembership.findUnique({
      where: { userId_cityId: { userId: req.user.id, cityId } },
    });

    if (!membership || membership.status !== "ACTIVE") {
      throw ApiError.forbidden("You do not have access to this city");
    }

    const rank = ROLE_RANK[membership.role];
    if (rank < ROLE_RANK[minRole]) {
      throw ApiError.forbidden(`Requires city role ${minRole} or higher`);
    }

    next();
  };
}
