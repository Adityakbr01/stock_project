// components/stocks/StockTable/useStocksTable.ts

import * as React from "react";
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { RawStock, Stock } from "./types";
import { scoreRangeFilter } from "./filters";
import { useDebounce } from "./useDebounce";
import { useStocksByDate } from "@/hooks/TanStack/queries/company/usestockByDateQuery";
import { columns as baseColumns } from "./stock-data";

export function useStocksTable(selectedDate: string) {
    const [scoreRange, setScoreRange] = React.useState<[number, number]>([0, 5]);
    const debouncedScoreRange = useDebounce(scoreRange, 300);

    const { data: rawStocks = [], isLoading } = useStocksByDate(selectedDate);

    const stocks = React.useMemo<Stock[]>(() => {
        return (rawStocks as RawStock[]).map((s) => {
            const scores = s.finalScores || [];
            const averageScore =
                scores.length > 0
                    ? scores.reduce((sum, x) => sum + (x.score ?? 0), 0) / scores.length
                    : 0;
            const date = scores.length > 0 ? scores[0].date : "-";

            return {
                ...s,
                date,
                averageScore: parseFloat(averageScore.toFixed(2)),
            };
        });
    }, [rawStocks]);

    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState({});

    const columns: ColumnDef<Stock>[] = baseColumns.map((col) => {
        if ("accessorKey" in col && col.accessorKey === "averageScore") {
            return { ...col, filterFn: scoreRangeFilter };
        }
        return col;
    }) as ColumnDef<Stock>[];

    const table = useReactTable({
        data: stocks,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: { sorting, columnFilters, columnVisibility, rowSelection },
        enableSortingRemoval: true,
    });

    React.useEffect(() => {
        table.getColumn("averageScore")?.setFilterValue(debouncedScoreRange);
    }, [debouncedScoreRange, table]);

    return {
        table,
        stocks,
        scoreRange,
        setScoreRange,
        isLoading,
    };
}
