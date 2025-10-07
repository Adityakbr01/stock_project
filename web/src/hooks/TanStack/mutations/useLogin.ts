import { useMutation, UseMutationResult } from "@tanstack/react-query";
import api from "@/api/axios";
import { useAuthStore } from "@/store/auth";
import toast from "react-hot-toast";
import { AxiosError } from "axios";

/* ---------- TYPES ---------- */
export interface LoginInput {
    email: string;
    password: string;
}

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    avatar: string;
    createdAt: string;
    updatedAt: string;
}

export interface LoginResponse {
    message: string;
    accessToken: string;
    refreshToken?: string;
    data: {
        user: User;
    };
}

interface ApiError {
    message: string;
    statusCode?: number;
    errors?: Record<string, string>;
}

/* ---------- HOOK ---------- */
export const useLogin = (): UseMutationResult<
    LoginResponse, // success type
    AxiosError<ApiError>, // error type
    LoginInput // input type
> => {
    const { setAccessToken, setUser } = useAuthStore();

    return useMutation<LoginResponse, AxiosError<ApiError>, LoginInput>({
        mutationFn: async (data) => {
            const res = await api.post<LoginResponse>("/auth/login", data);
            return res.data;
        },
        onSuccess: (data) => {
            setAccessToken(data.accessToken);
            setUser(data.data.user);
            console.log("✅ Login success:", data);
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
