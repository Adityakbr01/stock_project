"use client";

import { useStocksByDateRange } from "@/hooks/TanStack/queries/company/usestockByDateQuery";
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import * as React from "react";
import { Stock } from "./types";
import { useDebounce } from "./useDebounce";

export function useStocksTable(fromDate: string, toDate: string) {
    const [scoreRange, setScoreRange] = React.useState<[number, number]>([0, 20]);
    const debouncedScoreRange = useDebounce(scoreRange, 300);

    const { data: rawStocks = [], isLoading } = useStocksByDateRange({
        fromDate,
        toDate,
        minScore: debouncedScoreRange[0],
        maxScore: debouncedScoreRange[1],
    });
    const stocks = React.useMemo<Stock[]>(() => {
        return (rawStocks as Stock[]).map((s) => ({
            ...s,
            finalScores: (s.finalScores ?? []) // ✅ default to empty array
                .filter((f) => f.date >= fromDate && f.date <= toDate)
                .sort((a, b) => b.date.localeCompare(a.date)),
        }));
    }, [rawStocks, fromDate, toDate]);


    const allDates = React.useMemo<string[]>(() => {
        return Array.from(
            new Set(stocks.flatMap((s) => s.finalScores?.map((f) => f.date) ?? []))
        ).sort((a, b) => b.localeCompare(a));
    }, [stocks]);

    const getScoreColorClasses = React.useCallback((score: number) => {
        let bgColor = "";
        let textColor = "text-black";

        if (score <= 2) {
            // White (#ffffff) → Red (#ff0000)
            const t = score / 2; // normalize 0-2
            const start = { r: 255, g: 255, b: 255 };
            const end = { r: 255, g: 0, b: 0 };
            const r = Math.round(start.r + (end.r - start.r) * t);
            const g = Math.round(start.g + (end.g - start.g) * t);
            const b = Math.round(start.b + (end.b - start.b) * t);
            bgColor = `rgb(${r},${g},${b})`;
            textColor = t < 0.5 ? "text-black" : "text-white";
        } else if (score <= 3) {
            // Red (#ffcccc) → Soft Green (#c6f6d5)
            const t = (score - 2) / (3 - 2); // normalize 2-3
            const start = { r: 255, g: 204, b: 204 }; // soft red
            const end = { r: 198, g: 246, b: 213 };   // soft green
            const r = Math.round(start.r + (end.r - start.r) * t);
            const g = Math.round(start.g + (end.g - start.g) * t);
            const b = Math.round(start.b + (end.b - start.b) * t);
            bgColor = `rgb(${r},${g},${b})`;
            textColor = "text-black";
        } else {
            // Soft Green (#c6f6d5) → Dark Green (#2f855a)
            const t = Math.min((score - 3) / (20 - 3), 1); // normalize 3-20
            const start = { r: 198, g: 246, b: 213 };
            const end = { r: 47, g: 133, b: 90 };
            const r = Math.round(start.r + (end.r - start.r) * t);
            const g = Math.round(start.g + (end.g - start.g) * t);
            const b = Math.round(start.b + (end.b - start.b) * t);
            bgColor = `rgb(${r},${g},${b})`;
            textColor = "text-black";
        }

        return { bgClass: bgColor, textClass: textColor };
    }, []);





    const dateColumns: ColumnDef<Stock>[] = React.useMemo(
        () =>
            allDates.map((date) => ({
                id: date,
                header: date,
                accessorFn: (row: Stock) => row.finalScores?.find((f) => f.date === date)?.score ?? 0,
                cell: ({ getValue }) => {
                    const score = getValue() as number;
                    if (score === 0) return "-";
                    const { bgClass, textClass } = getScoreColorClasses(score);
                    return (
                        <span
                            style={{ backgroundColor: bgClass }}
                            className={`px-2 py-1 rounded-md font-medium ${textClass}`}
                        >
                            {score.toFixed(2)}
                        </span>
                    );
                },

            })),
        [allDates, getScoreColorClasses]
    );

    const baseColumns: ColumnDef<Stock>[] = React.useMemo(
        () => [
            { accessorKey: "symbol", header: "Symbol" },
            { accessorKey: "sector", header: "Sector" },
            { accessorKey: "industry", header: "Industry" },
            { accessorKey: "segment", header: "Segment" },
        ],
        []
    );

    const columns = React.useMemo(() => [...baseColumns, ...dateColumns], [baseColumns, dateColumns]);

    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});

    const table = useReactTable({
        data: stocks,
        columns,
        state: { sorting, columnFilters, columnVisibility, rowSelection },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        enableSortingRemoval: true,
    });

    return {
        table,
        stocks,
        scoreRange,
        setScoreRange,
        isLoading,
    };
}
