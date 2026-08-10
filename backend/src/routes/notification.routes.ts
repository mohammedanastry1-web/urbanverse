import { Router } from "express";
import { notificationController } from "../controllers/notification.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireCityRole } from "../middleware/rbac.middleware";

const router = Router();

router.use(requireAuth);

router.get("/me", notificationController.listMine);
router.patch("/:notificationId/read", notificationController.markRead);
router.get("/city/:id", requireCityRole("VIEWER"), notificationController.listForCity);

export default router;
