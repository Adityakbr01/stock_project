import { Router } from "express";
import { protect } from "@/middleware/custom/user/protect";
import { razorpayController } from "@/controllers/razorpay.controller";

const router = Router();

// 🔐 User subscribes to a plan
router.post("/subscribe", protect, razorpayController.subscribe);

// 🔐 Get current user's subscriptions
router.get("/mySubscription", protect, razorpayController.getSubscription);

// 🔐 Optional: webhook for payment updates (if you integrate any payment provider)
router.post("/webhook", razorpayController.webhook);


router.post("/create-order", protect, razorpayController.createPaymentOrder);
router.post("/verify-payment", protect, razorpayController.verifyPayment);



export default router;
