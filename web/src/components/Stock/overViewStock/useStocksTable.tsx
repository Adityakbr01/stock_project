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
import { scoreRangeFilter } from "./filters";
import { RawStock, Stock } from "./types";
import { useDebounce } from "./useDebounce";

export function useStocksTable(fromDate: string, toDate: string) {
    const [scoreRange, setScoreRange] = React.useState<[number, number]>([0, 5]);
    const debouncedScoreRange = useDebounce(scoreRange, 300);

    const { data: rawStocks = [], isLoading } = useStocksByDateRange(fromDate, toDate);

    const stocks = React.useMemo<Stock[]>(() => {
        return (rawStocks as RawStock[]).map((s: RawStock): Stock => ({
            ...s,
            finalScores: s.finalScores
                .filter((f) => f.date >= fromDate && f.date <= toDate)
                .sort((a, b) => b.date.localeCompare(a.date)), // latest first
        }));
    }, [rawStocks, fromDate, toDate]);

    // Collect all unique dates in descending order (latest first)
    const allDates = React.useMemo<string[]>(() => {
        const dates = Array.from(
            new Set(stocks.flatMap((s) => s.finalScores?.map((f) => f.date) ?? []))
        ).sort((a, b) => b.localeCompare(a)); // latest first
        return dates;
    }, [stocks]);

    // Helper function to get color classes based on score
    const getScoreColorClasses = React.useCallback((score: number): { bgClass: string; textClass: string } => {
        if (score > 3.2) {
            return { bgClass: "bg-green-500", textClass: "text-white" };
        } else if (score > 3.0) {
            return { bgClass: "bg-yellow-500", textClass: "text-black" };
        } else {
            return { bgClass: "bg-red-500", textClass: "text-white" };
        }
    }, []);

    // Dynamic date columns with colored badges and accessorFn for filtering/sorting
    const dateColumns: ColumnDef<Stock>[] = React.useMemo(() =>
        allDates.map((date: string) => ({
            id: date,
            header: date,
            accessorFn: (row: Stock): number => row.finalScores?.find((f) => f.date === date)?.score ?? 0,
            cell: ({ getValue }): React.ReactNode => {
                const score = getValue() as number;
                if (score === 0) return "-"; // Use 0 as indicator for no score

                const { bgClass, textClass } = getScoreColorClasses(score);

                return (
                    <span className={`px-2 py-1 rounded-md font-medium ${bgClass} ${textClass}`}>
                        {score.toFixed(2)}
                    </span>
                );
            },
            filterFn: scoreRangeFilter,
        })),
        [allDates, getScoreColorClasses]
    );

    // Base stock info columns (no score column)
    const baseColumns: ColumnDef<Stock>[] = React.useMemo(
        () => [
            { accessorKey: "symbol", header: "Symbol" },
            { accessorKey: "sector", header: "Sector" },
            { accessorKey: "industry", header: "Industry" },
            { accessorKey: "segment", header: "Segment" },
        ],
        []);

    // Combine base + date columns
    const columns = React.useMemo(() => [...baseColumns, ...dateColumns], [baseColumns, dateColumns]);

    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});

    const table = useReactTable({
        data: stocks,
        columns,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        enableSortingRemoval: true,
    });

    // Apply score range filter to the latest date column (with check to prevent infinite loop)
    React.useEffect(() => {
        if (allDates.length > 0) {
            const latestColumnId = allDates[0];
            const latestColumn = table.getColumn(latestColumnId);
            if (latestColumn) {
                const currentFilter = latestColumn.getFilterValue();
                // Prevent unnecessary set that could trigger re-render loop
                if (JSON.stringify(currentFilter) !== JSON.stringify(debouncedScoreRange)) {
                    latestColumn.setFilterValue(debouncedScoreRange);
                }
            }
        }
    }, [debouncedScoreRange, table, allDates]);

    return {
        table,
        stocks,
        scoreRange,
        setScoreRange,
        isLoading,
    };
}