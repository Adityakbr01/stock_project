"use client";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import React, { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { getUniqueValues } from "./filters";
import StockCardContent from "./StockCardContent";
import StockCardHeader from "./StockCardHeader";
import { Stock } from "./types";
import { useDebounce } from "./useDebounce";
import { useStocksTable } from "./useStocksTable";

export function StockTable() {
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(today.getMonth() - 6);

    const [fromDate, setFromDate] = useState(sixMonthsAgo.toISOString().split("T")[0]);
    const [toDate, setToDate] = useState(today.toISOString().split("T")[0]);

    const debouncedFromDate = useDebounce(fromDate, 300);
    const debouncedToDate = useDebounce(toDate, 300);

    const { table, stocks, scoreRange, setScoreRange, isLoading } = useStocksTable(
        debouncedFromDate,
        debouncedToDate
    );

    const [showConfirm, setShowConfirm] = useState(false);
    const [stockToDelete, setStockToDelete] = useState<Stock | null>(null);

    const uniqueSectors = useMemo(() => getUniqueValues(stocks, "sector"), [stocks]);
    const uniqueIndustries = useMemo(() => getUniqueValues(stocks, "industry"), [stocks]);
    const uniqueSegments = useMemo(() => getUniqueValues(stocks, "segment"), [stocks]);

    const handleDeleteStock = useCallback((stock: Stock) => {
        setStockToDelete(stock);
        setShowConfirm(true);
    }, []);

    const confirmDelete = useCallback(() => {
        if (stockToDelete) {
            toast.success(`Deleted ${stockToDelete.symbol}`);
            setShowConfirm(false);
            setStockToDelete(null);
        }
    }, [stockToDelete]);

    return (
        <TooltipProvider>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full min-h-screen md:p-6 pt-10 space-y-4"
            >
                <StockCardHeader
                    fromDate={fromDate}
                    toDate={toDate}
                    setFromDate={setFromDate}
                    setToDate={setToDate}
                    scoreRange={scoreRange}
                    setScoreRange={setScoreRange}
                />

                <StockCardContent
                    table={table}
                    uniqueSectors={uniqueSectors}
                    uniqueIndustries={uniqueIndustries}
                    uniqueSegments={uniqueSegments}
                    scoreRange={scoreRange}
                    setScoreRange={setScoreRange}
                    isLoading={isLoading}
                    handleDeleteStock={handleDeleteStock}
                />

                <ConfirmDialog
                    open={showConfirm}
                    onOpenChange={setShowConfirm}
                    title="Delete Stock"
                    description={`Delete "${stockToDelete?.symbol}"?`}
                    confirmText="Yes, Delete"
                    cancelText="Cancel"
                    onConfirm={confirmDelete}
                />
            </motion.div>
        </TooltipProvider>
    );
}

export default StockTable;