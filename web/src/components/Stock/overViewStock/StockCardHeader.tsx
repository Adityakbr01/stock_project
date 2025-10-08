import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React from 'react';

interface StockCardHeaderProps {
    fromDate: string;
    toDate: string;
    setFromDate: React.Dispatch<React.SetStateAction<string>>;
    setToDate: React.Dispatch<React.SetStateAction<string>>;
}

function StockCardHeader({ fromDate, toDate, setFromDate, setToDate }: StockCardHeaderProps) {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    return (
        <CardHeader className="flex flex-col sm:flex-row justify-between items-center pb-4 gap-4">
            <div>
                <CardTitle className="text-2xl">Stocks Dashboard</CardTitle>
                <CardDescription>Filter, sort, and view your stocks</CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                    <label htmlFor="fromDate" className="font-medium">From:</label>
                    <input
                        id="fromDate"
                        type="date"
                        value={fromDate}
                        max={toDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="border rounded-md px-2 py-1"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <label htmlFor="toDate" className="font-medium">To:</label>
                    <input
                        id="toDate"
                        type="date"
                        value={toDate}
                        min={fromDate}
                        max={today}
                        onChange={(e) => setToDate(e.target.value)}
                        className="border rounded-md px-2 py-1"
                    />
                </div>
            </div>
        </CardHeader>
    );
}

export default StockCardHeader;
