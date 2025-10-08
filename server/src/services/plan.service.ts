import { isValidObjectId, Types } from "mongoose";
import { IPlan, Plan } from "@/models/Payments/plan.mode";
import { ApiError } from "@/utils/ApiError";

export const planService = {
    // ✅ Create plan with createdBy
    async createPlan(data: Partial<IPlan>, userId: string) {
        if (!data.name) throw new ApiError(400, "Plan name is required");
        if (!data.price) throw new ApiError(400, "Plan price is required");

        // Check for duplicate name
        const existing = await Plan.findOne({ name: data.name });
        if (existing) throw new ApiError(400, `Plan with name '${data.name}' already exists`);

        const createdPlan = await Plan.create({
            ...data,
            createdBy: userId,
            updatedBy: userId,
        });

        return createdPlan;
    },

    // ✅ Get all active plans
    async getAllPlans() {
        return await Plan.find({ isActive: true }).sort({ price: 1 });
    },

    // ✅ Get plan by ID with validation
    async getPlanById(id: string) {
        if (!isValidObjectId(id)) throw new ApiError(400, "Invalid plan ID");

        const plan = await Plan.findById(id);
        if (!plan) throw new ApiError(404, "Plan not found");

        return plan;
    },

    // ✅ Update plan with updatedBy
    async updatePlan(id: string, data: Partial<IPlan>, userId: string) {
        if (!isValidObjectId(id)) throw new ApiError(400, "Invalid plan ID");

        // Prevent duplicate name
        if (data.name) {
            const existing = await Plan.findOne({ name: data.name, _id: { $ne: id } });
            if (existing) throw new ApiError(400, `Plan with name '${data.name}' already exists`);
        }

        const updatedPlan = await Plan.findByIdAndUpdate(
            id,
            { ...data, updatedBy: userId },
            { new: true }
        );

        if (!updatedPlan) throw new ApiError(404, "Plan not found");
        return updatedPlan;
    },

    // ✅ Delete plan
    async deletePlan(id: string) {
        if (!isValidObjectId(id)) throw new ApiError(400, "Invalid plan ID");

        const deletedPlan = await Plan.findByIdAndDelete(id);
        if (!deletedPlan) throw new ApiError(404, "Plan not found");

        return deletedPlan;
    },
};
