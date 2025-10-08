"use client";

import { useAuthStore } from "@/store/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

interface ProtectedSubscriptionProps {
    children: React.ReactNode;
}

export const ProtectedSubscription = ({ children }: ProtectedSubscriptionProps) => {
    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);
    const router = useRouter();

    const [allowed, setAllowed] = useState(false);
    const [toastShown, setToastShown] = useState(false); // ✅ Track if toast already shown

    useEffect(() => {
        if (loading) return; // wait for auth loading

        const subscription = user?.currentSubscription;
        const hasValidSubscription =
            !!subscription &&
            subscription.status === "active" &&
            new Date(subscription.endDate) >= new Date();

        const isAdmin = user?.role === "admin";

        if (hasValidSubscription || isAdmin) {
            setAllowed(true);
        } else {
            setAllowed(false);

            if (!toastShown) {
                const message = subscription
                    ? "Your subscription has expired. Please renew to access this content."
                    : "You don’t have an active subscription. Please subscribe to access this content.";

                toast.error(message, { duration: 5000 });
                setToastShown(true);
            }

            // Delay navigation to avoid React Strict Mode double mount issues
            setTimeout(() => router.push("/"), 300);
        }
    }, [loading, user, router, toastShown]);

    if (loading || !user || !allowed) {
        return (
            <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return <>{children}</>;
};
