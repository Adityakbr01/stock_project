// components/Guards/ProtectedAuth.tsx
"use client";

import { useAuthStore } from "@/store/auth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

interface ProtectedAuthProps {
    children: React.ReactNode;
}

export const ProtectedAuth = ({ children }: ProtectedAuthProps) => {
    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);
    const router = useRouter();
    const pathname = usePathname();

    const hasRedirected = useRef(false); // ✅ prevent multiple redirects/toasts

    useEffect(() => {
        if (loading || hasRedirected.current) return;

        if (!user) {
            toast.error("You need to log in first.");
            hasRedirected.current = true;
            router.push(`/signin?redirect=${pathname}`);
        }
    }, [user, loading, router, pathname]);

    if (loading || !user) {
        return (
            <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return <>{children}</>;
};
