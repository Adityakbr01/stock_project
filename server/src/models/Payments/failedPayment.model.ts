import { Document, Schema, Types, model } from "mongoose";

export interface IFailedPayment extends Document {
    user: Types.ObjectId;           // reference to the user
    plan: Types.ObjectId;           // reference to the plan attempted
    orderId: string;                // Razorpay order_id
    paymentId?: string;             // Razorpay payment_id (if available)
    signature?: string;             // Razorpay signature (if available)
    amount?: number;                // Payment amount (paise)
    currency?: string;              // Currency of payment
    errorMessage: string;           // Reason for failure
    createdAt: Date;
}

const failedPaymentSchema = new Schema<IFailedPayment>(
    {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        plan: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
        orderId: { type: String, required: true },
        paymentId: { type: String },
        signature: { type: String },
        amount: { type: Number },
        currency: { type: String },
        errorMessage: { type: String, required: true },
    },
    { timestamps: true }
);

export const FailedPayment = model<IFailedPayment>("FailedPayment", failedPaymentSchema);
