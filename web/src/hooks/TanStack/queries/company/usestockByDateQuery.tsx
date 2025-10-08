"use client"
import { useQuery } from "@tanstack/react-query"
import api from "@/api/axios"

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

