"use client";

import { MotionButton } from "@/components/motion-button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Table } from "@tanstack/react-table";
import Link from "next/link";
import React from "react";
import toast from "react-hot-toast";
import StockTableBody from "./StockTableBody";
import { Stock } from "./types";

interface StockCardContentProps {
    table: Table<Stock>;
    uniqueSectors: string[];
    uniqueIndustries: string[];
    uniqueSegments: string[];
    scoreRange: [number, number];
    setScoreRange: React.Dispatch<React.SetStateAction<[number, number]>>;
    isLoading: boolean;
    handleDeleteStock: (stock: Stock) => void;
}

function StockCardContent({
    table,
    uniqueSectors,
    uniqueIndustries,
    uniqueSegments,
    scoreRange,
    setScoreRange,
    isLoading,
    handleDeleteStock,
}: StockCardContentProps) {
    return (
        <CardContent>
            {/* Filters */}
            <div className="flex flex-wrap gap-4 md:gap-10 w-full mb-6">
                <Input
                    placeholder="Search Symbol..."
                    value={(table.getColumn("symbol")?.getFilterValue() as string) ?? ""}
                    onChange={(e) => table.getColumn("symbol")?.setFilterValue(e.target.value)}
                    className="max-w-xs"
                />

                {/* Sector Filter */}
                <Select
                    value={(table.getColumn("sector")?.getFilterValue() as string) ?? "all"}
                    onValueChange={(val) =>
                        table.getColumn("sector")?.setFilterValue(val === "all" ? undefined : val)
                    }
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter Sector" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {uniqueSectors.map((s) => (
                            <SelectItem key={s} value={s}>
                                {s}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Industry Filter */}
                <Select
                    value={(table.getColumn("industry")?.getFilterValue() as string) ?? "all"}
                    onValueChange={(val) =>
                        table.getColumn("industry")?.setFilterValue(val === "all" ? undefined : val)
                    }
                >
                    <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Filter Industry" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {uniqueIndustries.map((i) => (
                            <SelectItem key={i} value={i}>
                                {i}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Segment Filter */}
                <Select
                    value={(table.getColumn("segment")?.getFilterValue() as string) ?? "all"}
                    onValueChange={(val) =>
                        table.getColumn("segment")?.setFilterValue(val === "all" ? undefined : val)
                    }
                >
                    <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="Filter Segment" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {uniqueSegments.map((s) => (
                            <SelectItem key={s} value={s}>
                                {s}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Score Range Slider */}
                <div className="flex flex-col w-40">
                    <label className="text-sm mb-1">
                        Score range: {scoreRange[0]} — {scoreRange[1]}
                    </label>
                    <Slider
                        value={scoreRange}
                        onValueChange={(val: [number, number]) => setScoreRange(val)}
                        max={20}
                        step={0.01}
                    />
                </div>

                <MotionButton onClick={() => toast.success("Stock added")}>Add Stock</MotionButton>
            </div>

            {/* Table */}
            <StockTableBody table={table} isLoading={isLoading} handleDeleteStock={handleDeleteStock} />

            {/* Pagination */}
            <div className="flex items-center justify-center mt-4">
                <Link
                    className="text-blue-500 hover:underline"
                    href="/"
                >Go Home</Link>

                {/* <Pagination table={table} /> */}
            </div>
        </CardContent>
    );
}

export default StockCardContent;
