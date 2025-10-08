import { Router } from "express";

import { protect } from "@/middleware/custom/user/protect";
import { authorizeRoles } from "@/middleware/custom/user/authorizeRoles";
import { planController } from "@/controllers/plan.controller";
import { validateRequest } from "@/middleware/custom/validateSchema";
import { PlanSchema } from "@/validators/zod/plan";
import _config from "@/config";

const router = Router();

// 🌐 Public Route
router.get("/", planController.getAll); //tested

// 🔐 Admin Routes
router.post("/", protect, authorizeRoles(_config.ENV.Roles.ADMIN), validateRequest(PlanSchema), planController.create); //tested
router.get("/:id", protect, authorizeRoles(_config.ENV.Roles.ADMIN), planController.getOne); //tested
router.put("/:id", protect, authorizeRoles(_config.ENV.Roles.ADMIN), validateRequest(PlanSchema), planController.update); //tested
router.delete("/:id", protect, authorizeRoles(_config.ENV.Roles.ADMIN), planController.remove); //tested

export default router;
