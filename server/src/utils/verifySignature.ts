import crypto from "crypto";

export const verifyRazorpaySignature = (payload: any, signature: string): boolean => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;
    const expected = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(payload))
        .digest("hex");

    return expected === signature;
};
