// src/hooks/TanStack/mutations/useLogout.ts
import { useMutation } from "@tanstack/react-query";
import api from "@/api/axios";
import { useAuthStore } from "@/store/auth";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";

export const useLogout = () => {
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const router = useRouter();

    return useMutation({
        mutationFn: async () => {
            await api.post("/auth/logout");
        },
        onSuccess: () => {
            clearAuth();
            toast.success("Logged out successfully");
            router.push("/login"); // 👈 Optional: redirect
        },
        onError: (error: unknown) => {
            if (error && (error as AxiosError).isAxiosError) {
                const axiosError = error as AxiosError;
                console.error("Register Error:", axiosError.response?.data || axiosError.message);
            } else {
                console.error("Register Error:", error);
            }
        },
    });
};
