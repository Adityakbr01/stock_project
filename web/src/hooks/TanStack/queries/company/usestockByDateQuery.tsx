"use client"
import { useQuery } from "@tanstack/react-query"
import api from "@/api/axios"
import { useAuthStore } from "@/store/auth"

export interface FinalScore {
    date: string
    score: number
}

export interface Stock {
    symbol: string
    sector: string
    industry: string
    segment: string
    finalScores: FinalScore[]
}


export const useStocksByDate = (date?: string) => {
    const user = useAuthStore((state) => state.user);
    console.log(user);
    return useQuery({
        queryKey: ["stocks", "byDate", date],
        queryFn: async () => {
            console.log("📡 API CALL: Fetching stocks for", date); // ✅ Put it here
            const { data } = await api.get("/data/by-date", {
                params: date ? { date } : undefined,
            });
            return data.data;
        },
        enabled: !!date,
        staleTime: 5 * 60 * 1000,
    });
};

