"use client";

import api from "@/api/axios";
import { useQuery } from "@tanstack/react-query";

export interface FinalScore {
    date: string;
    score: number;
}

export interface Stock {
    symbol: string;
    sector: string;
    industry: string;
    segment: string;
    finalScores: FinalScore[];
}

export const useStocksByDateRange = (fromDate?: string, toDate?: string) => {
    return useQuery<Stock[]>({
        queryKey: ["stocks", "byDateRange", fromDate, toDate],
        queryFn: async () => {
            if (!fromDate || !toDate) {
                throw new Error("Both fromDate and toDate are required to fetch stocks");
            }

            console.log("📡 API CALL: Fetching stocks from", fromDate, "to", toDate);

            const { data } = await api.get("/data/by-date", {
                params: { fromDate, toDate },
            });

            return data.data as Stock[];
        },
        enabled: !!fromDate && !!toDate, // Only run if both dates exist
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};
