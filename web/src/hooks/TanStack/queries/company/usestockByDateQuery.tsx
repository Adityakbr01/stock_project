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

interface UseStocksByDateRangeOptions {
    fromDate?: string;
    toDate?: string;
    minScore?: number;
    maxScore?: number;
}

export const useStocksByDateRange = ({
    fromDate,
    toDate,
    minScore,
    maxScore,
}: UseStocksByDateRangeOptions) => {
    return useQuery<Stock[]>({
        queryKey: ["stocks", "byDateRange", fromDate, toDate, minScore, maxScore],
        queryFn: async () => {
            if (!fromDate || !toDate) {
                throw new Error("Both fromDate and toDate are required to fetch stocks");
            }

            console.log("📡 API CALL: Fetching stocks", { fromDate, toDate, minScore, maxScore });

            const { data } = await api.get("/data/by-date", {
                params: {
                    fromDate,
                    toDate,
                    ...(minScore !== undefined ? { minScore } : {}),
                    ...(maxScore !== undefined ? { maxScore } : {}),
                },
            });

            return data.data as Stock[];
        },
        enabled: !!fromDate && !!toDate,
        staleTime: 5 * 60 * 1000,
    });
};
