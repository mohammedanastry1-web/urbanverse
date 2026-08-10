import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { authService } from "../services/auth.service";
import { created, ok } from "../utils/apiResponse";
import { ApiError } from "../utils/ApiError";

const REFRESH_COOKIE = "uv_refresh_token";
const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    created(res, { accessToken: result.accessToken, user: result.user }, "Account created");
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    ok(res, { accessToken: result.accessToken, user: result.user }, "Logged in");
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) throw ApiError.unauthorized("No refresh token provided");

    const result = await authService.refresh(token);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    ok(res, { accessToken: result.accessToken, user: result.user }, "Token refreshed");
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) await authService.logout(token);
    res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
    ok(res, null, "Logged out");
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    ok(res, req.user, "Current user");
  }),
};
