import { Router } from "express";
import { cityController } from "../controllers/city.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireCityRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { cityIdParamSchema, createCitySchema, inviteMemberSchema, updateCitySchema } from "./city.schema";

const router = Router();

router.use(requireAuth);

router.get("/", cityController.list);
router.post("/", validate({ body: createCitySchema }), cityController.create);

router.get("/:id", validate({ params: cityIdParamSchema }), cityController.getOne);
router.patch(
  "/:id",
  validate({ params: cityIdParamSchema, body: updateCitySchema }),
  requireCityRole("CITY_ADMIN"),
  cityController.update
);
router.delete("/:id", validate({ params: cityIdParamSchema }), requireCityRole("CITY_ADMIN"), cityController.remove);

router.get("/:id/members", validate({ params: cityIdParamSchema }), requireCityRole("ANALYST"), cityController.listMembers);
router.post(
  "/:id/members",
  validate({ params: cityIdParamSchema, body: inviteMemberSchema }),
  requireCityRole("CITY_ADMIN"),
  cityController.inviteMember
);

export default router;
