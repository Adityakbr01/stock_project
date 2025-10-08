import razorpay from "@/config/razorpay";
import { FailedPayment } from "@/models/Payments/failedPayment.model";
import { Plan } from "@/models/Payments/plan.mode";
import { Subscription } from "@/models/Payments/Subscription.model";
import User from "@/models/Users/user.model";
;
import { ApiError } from "@/utils/ApiError";
import { Types } from "mongoose";

export const razorpayService = {
    // Create Razorpay subscription/order
    async createSubscription(planId: string, userId: string) {
        const plan = await Plan.findById(planId);
        if (!plan) throw new ApiError(404, "Plan not found");
        if (!plan.isActive) throw new ApiError(400, "Plan is not active");

        // Create Razorpay order/subscription
        const razorpaySubscription = await razorpay.subscriptions.create({
            plan_id: planId, // your Razorpay plan ID if you have one
            customer_notify: 1,
            total_count: 12, // e.g., 12 months
        });

        // Save subscription in DB
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(startDate.getMonth() + 12); // example 12 months

        const subscription = await Subscription.create({
            user: userId,
            plan: planId,
            startDate,
            endDate,
            status: "active",
            paymentId: razorpaySubscription.id,
        });

        // Update user
        const user = await User.findById(userId);
        if (user) {
            user.currentPlan = new Types.ObjectId(planId);
            user.subscriptions.push(subscription._id as Types.ObjectId);
            await user.save();
        }

        return { subscription, razorpaySubscription };
    },
    // Get subscriptions of a user
    async getUserSubscriptions(userId: string) {
        return Subscription.find({ user: userId }).populate("plan");
    },
    // Handle Razorpay webhook events
    async handleWebhook(payload: any) {
        // Example: update subscription status based on payment success/failure
        const { event, payload: p } = payload;

        if (event === "subscription.charged") {
            const subscriptionId = p.subscription?.entity?.id;
            const subscription = await Subscription.findOne({ paymentId: subscriptionId });
            if (subscription) subscription.status = "active";
            await subscription?.save();
        }

        if (event === "subscription.cancelled") {
            const subscriptionId = p.subscription?.entity?.id;
            const subscription = await Subscription.findOne({ paymentId: subscriptionId });
            if (subscription) subscription.status = "canceled";
            await subscription?.save();
        }

        return { success: true };
    },

    ///////////
    // ✅ Create Razorpay order
    async createPaymentOrder(planId: string, userId: string) {
        const plan = await Plan.findById(planId);
        if (!plan) throw new ApiError(404, "Plan not found");
        if (!plan.isActive) throw new ApiError(400, "Plan is not active");

        const amount = plan.price; // in paise
        const currency = plan.currency || "INR";

        const order = await razorpay.orders.create({
            amount,
            currency,
            receipt: `receipt_${new Date().getTime()}`,
            payment_capture: true,
        });

        return order;
    },
    // ✅ Verify Razorpay payment
    async verifyPayment(
        {
            order_id,
            payment_id,
            signature,
            amount,
            currency,
        }: { order_id: string; payment_id: string; signature: string; amount?: number; currency?: string },
        userId: string,
        planId: string
    ) {
        const crypto = await import("crypto");
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;
        const generated_signature = crypto
            .createHmac("sha256", secret)
            .update(order_id + "|" + payment_id)
            .digest("hex");

        // Signature verification failed
        if (generated_signature !== signature) {
            await FailedPayment.create({
                user: userId,
                plan: planId,
                orderId: order_id,
                paymentId: payment_id,
                signature,
                amount,
                currency,
                errorMessage: "Invalid payment signature",
            });
            throw new ApiError(400, "Invalid payment signature");
        }

        try {
            const user = await User.findById(userId);
            if (!user) throw new ApiError(404, "User not found");

            // Get latest subscription for this plan
            const latestSubscription = await Subscription.findOne({ user: userId, plan: planId })
                .sort({ endDate: -1 });

            // Set startDate and endDate based on renewal or new purchase
            let startDate = new Date();
            if (latestSubscription && latestSubscription.endDate > startDate) {
                startDate = latestSubscription.endDate; // extend from current subscription
            }

            const endDate = new Date(startDate);
            endDate.setMonth(endDate.getMonth() + 1); // plan duration = 1 month (adjust if needed)

            const subscription = await Subscription.create({
                user: user._id,
                plan: new Types.ObjectId(planId),
                startDate,
                endDate,
                status: "active",
                paymentId: payment_id,
            });

            user.currentPlan = new Types.ObjectId(planId);
            user.subscriptions.push(subscription._id as Types.ObjectId);
            await user.save();

            return subscription;
        } catch (err: any) {
            // Log DB errors as failed payments
            await FailedPayment.create({
                user: userId,
                plan: planId,
                orderId: order_id,
                paymentId: payment_id,
                signature,
                amount,
                currency,
                errorMessage: "Subscription creation failed: " + err.message,
            });
            throw new ApiError(500, "Subscription creation failed");
        }
    },
};
