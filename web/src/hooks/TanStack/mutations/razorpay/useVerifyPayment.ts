import { useMutation, UseMutationResult } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "@/api/axios";
import toast from "react-hot-toast";

interface Subscription {
    _id: string;
    plan: {
        _id: string;
        name: string;
        description: string;
        price: number;
        currency: string;
        period: string;
        features: string[];
        isActive: boolean;
    };
    status: "active" | "canceled" | "expired";
    startDate: string;
    endDate: string;
    paymentId?: string;
    remainingDays?: number;
    isActive?: boolean;
}

interface VerifyPaymentInput {
    order_id: string;
    payment_id: string;
    signature: string;
}

interface VerifyPaymentResponse {
    success: boolean;
    message: string;
    subscription?: Subscription; // properly typed
}

interface ApiErrorDetail {
    field?: string;
    message: string;
}

interface ApiErrorResponse {
    message: string;
    errors?: ApiErrorDetail[];
    statusCode: number;
}

export const useVerifyPayment = (): UseMutationResult<
    VerifyPaymentResponse,
    AxiosError<ApiErrorResponse>,
    VerifyPaymentInput
> => {
    return useMutation({
        mutationFn: async (data: VerifyPaymentInput) => {
            const res = await api.post<VerifyPaymentResponse>("/razorpay/verify-payment", data);
            return res.data;
        },

        onSuccess: (data) => {
            toast.success(data.message || "Payment verified successfully");
            console.log("✅ Payment verified:", data.subscription);
        },

        onError: (error: AxiosError<ApiErrorResponse>) => {
            const message = error.response?.data?.message || "Failed to verify payment. Please try again.";
            toast.error(message);
            console.error("❌ Payment verification error:", error);
        },
    });
};
