"use client";

import { useCreateOrder } from "@/hooks/TanStack/mutations/razorpay/useCreateOrder";
import { useVerifyPayment } from "@/hooks/TanStack/mutations/razorpay/useVerifyPayment";
import { Plan, usePlans } from "@/hooks/TanStack/queries/payment/planQuery";
import { useAuthStore } from "@/store/auth";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import PlanCard from "./PlanCard";

// ✅ Type for Razorpay handler response
interface RazorpayResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

// ✅ Type for verifyPayment mutation input
interface VerifyPaymentInput {
    order_id: string;
    payment_id: string;
    signature: string;
    planId: string;
}

interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    order_id: string;
    handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
    }) => void;
    prefill?: {
        name?: string;
        email?: string;
        contact?: string;
    };
    theme?: {
        color?: string;
    };
    [key: string]: unknown; // allow extra optional props like notes, image, etc.
}

// ✅ Add a proper Razorpay type to window
declare global {
    interface Window {
        Razorpay?: new (options: RazorpayOptions) => { open: () => void };
    }
}

const razorpayKey = "rzp_test_RQuFhxpKeZpmZZ";

export default function PlansList() {
    const { data, isLoading, isError } = usePlans();
    const user = useAuthStore((state) => state.user);

    const { mutateAsync: createOrder } = useCreateOrder();
    const { mutate: verifyPayment } = useVerifyPayment();

    const [activePlanId, setActivePlanId] = useState<string | null>(null);
    const [verifyingPlanId, setVerifyingPlanId] = useState<string | null>(null);

    const handleSubscribe = async (planId: string) => {
        if (!user) {
            toast.error("You need to log in first");
            return;
        }

        try {
            setActivePlanId(planId);

            const order = await createOrder({ planId });

            if (!window.Razorpay) {
                toast.error("Razorpay SDK failed to load. Please refresh and try again.");
                setActivePlanId(null);
                return;
            }

            const razorpayOptions = {
                key: razorpayKey,
                amount: order.amount,
                currency: order.currency,
                name: "Stocks Pro",
                description: "Subscription Payment",
                order_id: order.id,
                handler: (response: RazorpayResponse) => {
                    setVerifyingPlanId(planId);
                    toast.loading("Verifying payment...");

                    // ✅ Make sure to pass correct type
                    const payload: VerifyPaymentInput = {
                        order_id: response.razorpay_order_id,
                        payment_id: response.razorpay_payment_id,
                        signature: response.razorpay_signature,
                        planId,
                    };

                    verifyPayment(payload);
                },
                prefill: {
                    email: user.email,
                    name: user.name || "",
                },
                theme: {
                    color: "#6366F1",
                },
            };

            const rzp = new window.Razorpay(razorpayOptions);
            rzp.open();
        } catch (err: unknown) {
            // ✅ Properly type the error
            const message = err instanceof Error ? err.message : "Failed to create order";
            console.error("Failed to create Razorpay order:", err);
            toast.error(message);
        } finally {
            setActivePlanId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-40">
                <Loader2 className="animate-spin w-6 h-6 text-muted-foreground" />
            </div>
        );
    }

    if (isError || !data?.plans) {
        return (
            <div className="text-center text-red-500">
                Failed to load plans. Please try again later.
            </div>
        );
    }

    return (
        <div className="grid max-w-5xl grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {data.plans.map((plan: Plan) => (
                <PlanCard
                    key={plan._id}
                    plan={plan}
                    handleSubscribe={handleSubscribe}
                    isCreatingOrder={activePlanId === plan._id}
                    isVerifying={verifyingPlanId === plan._id}
                />
            ))}
        </div>
    );
}
