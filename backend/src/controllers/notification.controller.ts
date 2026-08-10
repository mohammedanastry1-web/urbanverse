import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { notificationService } from "../services/notification.service";
import { ApiError } from "../utils/ApiError";
import { ok } from "../utils/apiResponse";

export const notificationController = {
  listMine: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const unreadOnly = req.query.unread === "true";
    const notifications = await notificationService.listForUser(req.user.id, unreadOnly);
    ok(res, notifications);
  }),

  listForCity: asyncHandler(async (req: Request, res: Response) => {
    const notifications = await notificationService.listForCity(req.params.id);
    ok(res, notifications);
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    const notification = await notificationService.markRead(req.params.notificationId);
    ok(res, notification);
  }),
};
