// hooks/useCreateOrder.ts
import api from "@/api/axios";
import { useMutation } from "@tanstack/react-query";
// import { User } from "../user/useLogin";

/* ---------- Input & Response Types ---------- */
// interface CreateOrderInput {
//     planId: string;
// }

// interface RazorpayOrderResponse {
//     orderId: string;
//     amount: number;
//     currency: string;
//     razorpayKeyId: string;
//     message: string;
//     accessToken?: string;
//     user?: User
// }

/* ---------- HOOK ---------- */
export const useCreateOrder = () => {
    return useMutation({
        mutationFn: async ({ planId }: { planId: string }) => {
            const res = await api.post("/razorpay/create-order", { planId });

            if (!res.data?.data) throw new Error("Order creation failed");

            return res.data.data; // Return the actual order object here
        },
    });
};


