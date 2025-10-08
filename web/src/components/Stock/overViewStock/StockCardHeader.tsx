import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import React from 'react';

interface StockCardHeaderProps {
    selectedDate: string;
    setSelectedDate: React.Dispatch<React.SetStateAction<string>>;
}

function StockCardHeader({ selectedDate, setSelectedDate }: StockCardHeaderProps) {
    return (
        <CardHeader className="flex justify-between items-center pb-4">
            <div>
                <CardTitle className="text-2xl">Stocks Dashboard</CardTitle>
                <CardDescription>Filter, sort, and view your stocks</CardDescription>
            </div>

            <Input
                placeholder="Select Date"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                    console.log("Date changed to:", e.target.value);
                    setSelectedDate(e.target.value);
                }}
                className="w-48"
            />
        </CardHeader>
    );
}

export default StockCardHeader;
