import { useMutation, UseMutationResult } from "@tanstack/react-query";
import api from "@/api/axios";
import { Subscription, useAuthStore } from "@/store/auth";
import type { UserAPIResponse } from "@/store/auth"; // ✅ import correct API user type
import toast from "react-hot-toast";
import { AxiosError } from "axios";

/* ---------- TYPES ---------- */
export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResponse {
    message: string;
    accessToken: string;
    refreshToken?: string;
    data: {
        user: UserAPIResponse; // ✅ this matches API shape
    };
}

interface ApiError {
    message: string;
    statusCode?: number;
    errors?: Record<string, string>;
}

/* ---------- HOOK ---------- */
export const useLogin = (): UseMutationResult<
    LoginResponse,
    AxiosError<ApiError>,
    LoginInput
> => {
    const { setAccessToken, setUser } = useAuthStore();

    return useMutation({
        mutationFn: async (data) => {
            const res = await api.post<LoginResponse>("/auth/login", data);
            return res.data;
        },
        onSuccess: (data) => {
            const apiUser = data.data.user;

            // ✅ Transform API user to match the internal `User` type used in store
            const transformedUser = {
                id: apiUser._id,
                email: apiUser.email,
                name: apiUser.username || "",
                role: apiUser.role,
                avatar: apiUser.profilePicture || "",
                createdAt: apiUser.createdAt,
                updatedAt: apiUser.updatedAt,
                subscriptions: apiUser.subscriptions || [],
                currentSubscription: apiUser.currentSubscription || null,
            };

            setAccessToken(data.accessToken);
            setUser(transformedUser); // ✅ Type-safe
            toast.success(data.message || "Logged in successfully");
        },
        onError: (error) => {
            console.error("❌ Login error:", error);
            const message =
                error.response?.data?.message || "Login failed. Please try again.";
            toast.error(message);
        },
    });
};
