// models/Subscription.ts
import { Schema, model, Document, Types } from "mongoose";

export interface ISubscription extends Document {
    user: Types.ObjectId;      // reference to User
    plan: Types.ObjectId;      // reference to Plan
    status: "active" | "canceled" | "expired";
    startDate: Date;
    endDate: Date;
    paymentId?: string;        // optional, if you integrate payment
    createdAt: Date;
    updatedAt: Date;

    // Virtuals
    remainingDays?: number;
    isActive?: boolean;
}

const subscriptionSchema = new Schema<ISubscription>(
    {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        plan: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
        status: {
            type: String,
            enum: ["active", "canceled", "expired"],
            default: "active",
        },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        paymentId: { type: String },
    },
    { timestamps: true }
);

// ✅ Virtual: remainingDays
subscriptionSchema.virtual("remainingDays").get(function () {
    const today = new Date();
    if (this.endDate < today) return 0;
    const diffTime = this.endDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // days remaining
});

// ✅ Virtual: isActive
subscriptionSchema.virtual("isActive").get(function () {
    return this.status === "active" && this.endDate >= new Date();
});

// ✅ Pre-save hook to automatically update status if expired
subscriptionSchema.pre("save", function (next) {
    if (this.endDate < new Date() && this.status === "active") {
        this.status = "expired";
    }
    next();
});

export const Subscription = model<ISubscription>("Subscription", subscriptionSchema);
