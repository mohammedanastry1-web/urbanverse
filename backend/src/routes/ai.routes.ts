import { Router } from "express";
import rateLimit from "express-rate-limit";
import { aiController } from "../controllers/ai.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

const aiLimiter = rateLimit({ windowMs: 60_000, max: 30 });

router.use(requireAuth);
router.post("/chat", aiLimiter, aiController.chat);

export default router;
