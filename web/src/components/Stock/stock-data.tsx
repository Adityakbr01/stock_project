// app/components/stock-data.tsx
// (Updated with more mock data and actions; same structure)
import { ColumnDef } from "@tanstack/react-table"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export type Stock = {
    id: string
    symbol: string
    sector: string
    industry: string
    segment: string
    averageScore: number
    date: string
}

export const stocks: Stock[] = [
    {
        id: "1",
        symbol: "ITC",
        sector: "",
        industry: "",
        segment: "F&O",
        averageScore: 3.388,
        date: "2025-09-30",
    },
    {
        id: "2",
        symbol: "SBIN",
        sector: "Financial",
        industry: "Banking Services",
        segment: "F&O",
        averageScore: 3.271,
        date: "2025-10-01",
    },
    {
        id: "3",
        symbol: "INFY",
        sector: "Technology",
        industry: "Software & IT Services",
        segment: "F&O",
        averageScore: 3.221,
        date: "2025-10-02",
    },
    {
        id: "4",
        symbol: "LICI",
        sector: "Financial",
        industry: "Insurance",
        segment: "F&O",
        averageScore: 3.221,
        date: "2025-09-28",
    },
    {
        id: "5",
        symbol: "ICICIBANK",
        sector: "Financial",
        industry: "Banking Services",
        segment: "F&O",
        averageScore: 3.210,
        date: "2025-10-03",
    },
    {
        id: "6",
        symbol: "HCLTECH",
        sector: "Technology",
        industry: "Software & IT Services",
        segment: "F&O",
        averageScore: 3.179,
        date: "2025-09-29",
    },
    {
        id: "7",
        symbol: "HDFCBANK",
        sector: "Financial",
        industry: "Banking Services",
        segment: "F&O",
        averageScore: 3.154,
        date: "2025-10-04",
    },
    {
        id: "8",
        symbol: "LT",
        sector: "Industrials",
        industry: "Construction & Engineering",
        segment: "F&O",
        averageScore: 3.123,
        date: "2025-09-27",
    },
    {
        id: "9",
        symbol: "SUNPHARMA",
        sector: "",
        industry: "",
        segment: "F&O",
        averageScore: 3.118,
        date: "2025-10-05",
    },
    {
        id: "10",
        symbol: "HINDUNILVR",
        sector: "Consumer Non-Cyclicals",
        industry: "Personal & Household Products & Services",
        segment: "F&O",
        averageScore: 3.095,
        date: "2025-09-26",
    },
    {
        id: "11",
        symbol: "BHARTIARTL",
        sector: "Technology",
        industry: "Telecommunications Services",
        segment: "F&O",
        averageScore: 3.080,
        date: "2025-10-06",
    },
    {
        id: "12",
        symbol: "TCS",
        sector: "Technology",
        industry: "Software & IT Services",
        segment: "F&O",
        averageScore: 3.026,
        date: "2025-09-25",
    },
    {
        id: "13",
        symbol: "BAJFINANCE",
        sector: "Financial",
        industry: "Banking Services",
        segment: "F&O",
        averageScore: 2.985,
        date: "2025-09-24",
    },
    {
        id: "14",
        symbol: "NTPC",
        sector: "Utilities",
        industry: "Electrical Utilities & IPPs",
        segment: "F&O",
        averageScore: 2.981,
        date: "2025-09-23",
    },
    {
        id: "15",
        symbol: "RELIANCE",
        sector: "Energy",
        industry: "Oil & Gas",
        segment: "F&O",
        averageScore: 2.902,
        date: "2025-09-22",
    },
]

export const columns: ColumnDef<Stock>[] = [
    {
        accessorKey: "symbol",
        header: "SYMBOL",
    },
    {
        accessorKey: "sector",
        header: "Sector",
        cell: ({ row }) => {
            const sector = row.getValue("sector") as string
            return (
                <div className="flex items-center">
                    {sector ? <span className="ml-2">{sector}</span> : <span className="text-muted-foreground">N/A</span>}
                </div>
            )
        },
    },
    {
        accessorKey: "industry",
        header: "Industry",
        cell: ({ row }) => {
            const industry = row.getValue("industry") as string
            return (
                <div className="flex items-center">
                    {industry ? <span className="ml-2">{industry}</span> : <span className="text-muted-foreground">N/A</span>}
                </div>
            )
        },
    },
    {
        accessorKey: "segment",
        header: "Segment",
    },
    {
        accessorKey: "averageScore",
        header: "Average Final Score",
        cell: ({ row }) => {
            const score = parseFloat(row.getValue("averageScore"))
            const status = score > 3.2 ? "High" : score > 3.0 ? "Med" : "Low"
            const desc = score > 3.2
                ? "Above 3.2 – Strong performance"
                : score > 3.0
                    ? "Between 3.0 and 3.2 – Moderate performance"
                    : "Below 3.0 – Low performance"

            return (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="flex items-center justify-end cursor-pointer">
                                <span className="text-right font-medium mr-2">{score.toFixed(3)}</span>
                                <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${score > 3.2
                                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                            : score > 3.0
                                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                        }`}
                                >
                                    {status}
                                </span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>{desc}</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            )
        },
    },
]
