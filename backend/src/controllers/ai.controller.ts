import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { aiChatService } from "../services/aiChat.service";
import { ApiError } from "../utils/ApiError";
import { ok } from "../utils/apiResponse";

export const aiController = {
  chat: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const { message, cityId, conversationId } = req.body as {
      message: string;
      cityId?: string;
      conversationId?: string;
    };
    if (!message?.trim()) throw ApiError.badRequest("message is required");

    const result = await aiChatService.sendMessage(req.user.id, message, cityId, conversationId);
    ok(res, result);
  }),
};
