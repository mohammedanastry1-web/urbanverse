import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { cityService } from "../services/city.service";
import { created, noContent, ok } from "../utils/apiResponse";
import { ApiError } from "../utils/ApiError";

export const cityController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const cities = await cityService.listForUser(req.user.id, req.user.role);
    ok(res, cities);
  }),

  getOne: asyncHandler(async (req: Request, res: Response) => {
    const city = await cityService.getById(req.params.id);
    ok(res, city);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const city = await cityService.create(req.user.id, req.body);
    created(res, city, "City created");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const city = await cityService.update(req.params.id, req.body);
    ok(res, city, "City updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await cityService.remove(req.params.id);
    noContent(res);
  }),

  inviteMember: asyncHandler(async (req: Request, res: Response) => {
    const membership = await cityService.inviteMember(req.params.id, req.body.email, req.body.role);
    created(res, membership, "Member invited");
  }),

  listMembers: asyncHandler(async (req: Request, res: Response) => {
    const members = await cityService.listMembers(req.params.id);
    ok(res, members);
  }),
};
