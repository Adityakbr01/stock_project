"use client";

import { Calendar } from "@/components/ui/calendar";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import React from "react";

interface StockCardHeaderProps {
    fromDate: string; // API format yyyy-mm-dd
    toDate: string;   // API format yyyy-mm-dd
    setFromDate: React.Dispatch<React.SetStateAction<string>>;
    setToDate: React.Dispatch<React.SetStateAction<string>>;
    scoreRange: [number, number];
    setScoreRange: React.Dispatch<React.SetStateAction<[number, number]>>;
}

// Format date for user display: yyyy.mm.dd
function formatDisplayDate(date: string) {
    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}.${mm}.${dd}`;
}

// Format date for API: yyyy-mm-dd
function formatApiDate(date: Date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

function StockCardHeader({
    fromDate,
    toDate,
    setFromDate,
    setToDate,
}: StockCardHeaderProps) {
    const today = new Date().toISOString().split("T")[0];

    // Month states to fix calendar jump issue
    const [fromMonth, setFromMonth] = React.useState(new Date(fromDate));
    const [toMonth, setToMonth] = React.useState(new Date(toDate));

    React.useEffect(() => {
        setFromMonth(new Date(fromDate));
    }, [fromDate]);

    React.useEffect(() => {
        setToMonth(new Date(toDate));
    }, [toDate]);

    return (
        <CardHeader className="flex flex-col sm:flex-row justify-between items-center pb-4 gap-4">
            <div>
                <CardTitle className="text-2xl">Stocks Dashboard</CardTitle>
                <CardDescription>Filter, sort, and view your stocks</CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 mb-4">
                {/* From Date */}
                <div className="flex items-center gap-2">
                    <Label className="font-medium">From:</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Input
                                readOnly
                                value={formatDisplayDate(fromDate)}
                                className="cursor-pointer"
                            />
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={new Date(fromDate)}
                                month={fromMonth}
                                onMonthChange={setFromMonth}
                                onSelect={(date) => {
                                    if (!date) return;
                                    setFromDate(formatApiDate(date));
                                    setFromMonth(date);
                                }}
                                disabled={{ after: new Date(toDate) }}
                            />
                        </PopoverContent>
                    </Popover>
                </div>

                {/* To Date */}
                <div className="flex items-center gap-2">
                    <Label className="font-medium">To:</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Input
                                readOnly
                                value={formatDisplayDate(toDate)}
                                className="cursor-pointer"
                            />
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={new Date(toDate)}
                                month={toMonth}
                                onMonthChange={setToMonth}
                                onSelect={(date) => {
                                    if (!date) return;
                                    setToDate(formatApiDate(date));
                                    setToMonth(date);
                                }}
                                disabled={{
                                    before: new Date(fromDate),
                                    after: new Date(today)
                                }}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
        </CardHeader>
    );
}

export default StockCardHeader;