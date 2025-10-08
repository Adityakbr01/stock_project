import { Response } from "express";

import { AuthenticatedRequest } from "@/middleware/custom/user/protect";
import { ApiError } from "@/utils/ApiError";
import { planService } from "@/services/plan.service";
import { PlanInput } from "@/validators/zod/plan";

export const planController = {
    // ✅ Create plan (Admin only)
    async create(req: AuthenticatedRequest, res: Response) {
        const plan = await planService.createPlan(req.body as PlanInput, req.user!.id);
        res.status(201).json({ success: true, plan });
    },

    // 🌐 Public - get all active plans
    async getAll(req: AuthenticatedRequest, res: Response) {
        const plans = await planService.getAllPlans();
        res.status(200).json({ success: true, plans });
    },

    // ✅ Admin - get single plan
    async getOne(req: AuthenticatedRequest, res: Response) {
        const { id } = req.params;
        if (!id) throw new ApiError(400, "Plan ID is required");

        const plan = await planService.getPlanById(id);
        if (!plan) throw new ApiError(404, "Plan not found");

        res.status(200).json({ success: true, plan });
    },

    // ✅ Admin - update plan
    async update(req: AuthenticatedRequest, res: Response) {
        const { id } = req.params;
        if (!id) throw new ApiError(400, "Plan ID is required");

        const plan = await planService.updatePlan(id, req.body as PlanInput, req.user!.id);
        if (!plan) throw new ApiError(404, "Plan not found");

        res.status(200).json({ success: true, plan });
    },

    // ✅ Admin - delete plan
    async remove(req: AuthenticatedRequest, res: Response) {
        const { id } = req.params;
        if (!id) throw new ApiError(400, "Plan ID is required");

        const plan = await planService.deletePlan(id);
        if (!plan) throw new ApiError(404, "Plan not found");

        res.status(200).json({ success: true, message: "Plan deleted successfully" });
    },
};
