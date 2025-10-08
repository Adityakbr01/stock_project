import { Router } from "express";
import authRouter from "@/routes/auth.routes";
import dataRouter from "@/routes/staticStock.routes";
import razorpayRouter from "./razorpay.routes";
import planRouter from "./plan.routes";



const router = Router();

router.use("/auth", authRouter);
router.use("/data", dataRouter);
router.use("/razorpay", razorpayRouter);
router.use("/plan", planRouter)

router.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date() });
});


export default router;
