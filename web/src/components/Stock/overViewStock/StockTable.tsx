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
    // Initialize selectedDate once on mount
    const [selectedDate, setSelectedDate] = useState(() => {
        const today = new Date();
        return today.toISOString().split("T")[0]; // YYYY-MM-DD
    });

    // Debounce selectedDate input to reduce API or filtering calls
    const debouncedDate = useDebounce(selectedDate, 300);

    // Fetch table data and state from your custom hook
    const { table, stocks, scoreRange, setScoreRange, isLoading } = useStocksTable(debouncedDate);

    // Manage confirmation dialog state
    const [showConfirm, setShowConfirm] = useState(false);
    const [stockToDelete, setStockToDelete] = useState<Stock | null>(null);

    // Memoize unique filter values to prevent recalculation
    const uniqueSectors = useMemo(() => getUniqueValues(stocks, "sector"), [stocks]);
    const uniqueIndustries = useMemo(() => getUniqueValues(stocks, "industry"), [stocks]);
    const uniqueSegments = useMemo(() => getUniqueValues(stocks, "segment"), [stocks]);

    // Memoize delete handler to prevent unnecessary re-renders in children
    const handleDeleteStock = useCallback((stock: Stock) => {
        setStockToDelete(stock);
        setShowConfirm(true);
    }, []);

    // Memoize confirmation handler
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
                className="w-full min-h-screen md:p-6 pt-10"
            >
                <StockCardHeader selectedDate={selectedDate} setSelectedDate={setSelectedDate} />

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
