import { z } from "zod";

// ✅ Zod schema for Plan
export const PlanSchema = z.object({
    name: z
        .string()
        .min(3, "Plan name must be at least 3 characters")
        .max(100, "Plan name must be less than 100 characters"),

    description: z
        .string()
        .min(10, "Description must be at least 10 characters")
        .max(500, "Description too long"),

    price: z
        .number()
        .positive("price must be a positive number")
        .int("price must be an integer (in paise)"),

    currency: z.enum(["INR", "USD"]).default("INR"),

    // daily / weekly / monthly / yearly — useful for your own billing cycles
    period: z.enum(["daily", "weekly", "monthly", "yearly"]).default("monthly"),

    // allows you to enable/disable plans without deleting them
    isActive: z.boolean().default(true),

    // list of features the plan offers
    features: z
        .array(z.string().min(1, "Feature name can't be empty"))
        .default([]),
});

// ✅ TypeScript type from Zod schema
export type PlanInput = z.infer<typeof PlanSchema>;
