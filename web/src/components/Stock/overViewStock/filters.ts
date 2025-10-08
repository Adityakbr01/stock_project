// components/stocks/StockTable/filters.ts

import { FilterFn } from "@tanstack/react-table";
import { Stock } from "./types";

export const scoreRangeFilter: FilterFn<Stock> = (row, columnId, filterValue) => {
    const [min, max] = filterValue as [number | undefined, number | undefined];
    const value = row.getValue(columnId) as number;
    if (min != null && value < min) return false;
    if (max != null && value > max) return false;
    return true;
};

export const getUniqueValues = (stocks: Stock[], key: keyof Stock): string[] => {
    return Array.from(new Set(stocks.map((s) => s[key]))).filter(Boolean) as string[];
};
