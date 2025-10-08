import { Request, Response } from "express";
import { AuthenticatedRequest } from "@/middleware/custom/user/protect";
import { razorpayService } from "@/services/razorpay.service";
import { wrapAsync } from "@/utils/wrapAsync";
import { ApiError } from "@/utils/ApiError";
import { ApiResponder } from "@/utils/response";

export const razorpayController = {
    // Create a Razorpay subscription/order and return to client
    subscribe: wrapAsync(async (req: AuthenticatedRequest, res: Response) => {
        const { planId } = req.body;
        if (!planId) {
            throw new ApiError(400, "planId is required");
        }

        const subscription = await razorpayService.createSubscription(planId, req.user!.id);
        ApiResponder.success(res, 200, "Subscription created successfully", subscription);
    }),

    // Get subscriptions of the logged-in user
    getSubscription: wrapAsync(async (req: AuthenticatedRequest, res: Response) => {
        const subscriptions = await razorpayService.getUserSubscriptions(req.user!.id);
        ApiResponder.success(res, 200, "Fetched user subscriptions", subscriptions);
    }),

    // Razorpay webhook handler
    webhook: wrapAsync(async (req: Request, res: Response) => {
        const webhookResponse = await razorpayService.handleWebhook(req.body);
        ApiResponder.success(res, 200, "Webhook received", webhookResponse);
    }),



    //////////////////
    createPaymentOrder: wrapAsync(async (req: AuthenticatedRequest, res: Response) => {
        const { planId } = req.body;

        if (!planId) {
            throw new ApiError(400, "planId is required");
        }

        const order = await razorpayService.createPaymentOrder(planId, req.user!.id);
        ApiResponder.success(res, 200, "Payment order created", order);
    }),
    verifyPayment: wrapAsync(async (req: AuthenticatedRequest, res: Response) => {
        const { order_id, payment_id, signature, planId } = req.body;

        console.log("req.body", req.body)

        if (!order_id || !payment_id || !signature || !planId) {
            throw new ApiError(400, "Missing required payment verification fields");
        }

        const subscription = await razorpayService.verifyPayment(
            { order_id, payment_id, signature },
            req.user!.id,
            planId
        );

        ApiResponder.success(res, 200, "Payment verified and subscription created", subscription);
    }),
};
