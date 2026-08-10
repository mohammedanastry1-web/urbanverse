import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { metricsService } from "../services/metrics.service";
import { ok } from "../utils/apiResponse";

export const metricsController = {
  latest: asyncHandler(async (req: Request, res: Response) => {
    const snapshot = await metricsService.latest(req.params.id);
    ok(res, snapshot);
  }),

  history: asyncHandler(async (req: Request, res: Response) => {
    const hours = req.query.hours ? Number(req.query.hours) : 24;
    const history = await metricsService.history(req.params.id, hours);
    ok(res, history);
  }),

  heatmap: asyncHandler(async (req: Request, res: Response) => {
    const heatmap = await metricsService.zoneHeatmap(req.params.id);
    ok(res, heatmap);
  }),
};
