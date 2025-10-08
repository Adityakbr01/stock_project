// models/Plan.ts
import { Schema, model, Document } from "mongoose";

export interface IPlan extends Document {
    name: string;
    description: string;
    price: number; // stored in paise (e.g. ₹299 = 29900)
    currency: string;
    period: "daily" | "weekly" | "monthly" | "yearly";
    features: string[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    createdBy: Schema.Types.ObjectId;
    updatedBy: Schema.Types.ObjectId;
}

const planSchema = new Schema<IPlan>(
    {
        name: { type: String, required: true },
        description: { type: String, required: true },
        price: { type: Number, required: true },
        currency: { type: String, default: "INR" },
        period: {
            type: String,
            enum: ["daily", "weekly", "monthly", "yearly"],
            required: true,
        },
        features: { type: [String], default: [] },
        isActive: { type: Boolean, default: true },
        createdBy: { type: Schema.Types.ObjectId, ref: "User" },
        updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

export const Plan = model<IPlan>("Plan", planSchema);
