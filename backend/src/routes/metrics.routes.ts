import { Router } from "express";
import { metricsController } from "../controllers/metrics.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireCityRole } from "../middleware/rbac.middleware";

const router = Router({ mergeParams: true });

router.use(requireAuth);
router.use(requireCityRole("VIEWER"));

router.get("/:id/metrics/latest", metricsController.latest);
router.get("/:id/metrics/history", metricsController.history);
router.get("/:id/metrics/heatmap", metricsController.heatmap);

export default router;
