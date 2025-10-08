"use client"
import { useQuery } from "@tanstack/react-query"
import api from "@/api/axios"

export interface Plan {
    _id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    period: "monthly" | "yearly" | string;
    features: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

interface PlansResponse {
    success: boolean;
    plans: Plan[];
}

export const usePlans = () => {
    return useQuery<PlansResponse>({
        queryKey: ["plans"],
        queryFn: async () => {
            console.log("📡 API CALL: Fetching plans");
            const { data } = await api.get("/plan");
            return data;
        },
        staleTime: 15 * 60 * 1000,
    });
};
