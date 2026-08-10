import { Router } from "express";
import authRoutes from "./auth.routes";
import cityRoutes from "./city.routes";
import metricsRoutes from "./metrics.routes";
import notificationRoutes from "./notification.routes";
import aiRoutes from "./ai.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/cities", cityRoutes);
router.use("/cities", metricsRoutes); // mounts /cities/:id/metrics/*
router.use("/notifications", notificationRoutes);
router.use("/ai", aiRoutes);

router.get("/health", (_req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

export default router;
