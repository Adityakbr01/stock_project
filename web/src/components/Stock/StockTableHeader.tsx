"use client"

import { TableHead, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { flexRender, HeaderGroup } from "@tanstack/react-table"

interface StockTableHeaderProps<T> {
    headerGroups: HeaderGroup<T>[]
}

export function StockTableHeader<T>({ headerGroups }: StockTableHeaderProps<T>) {
    return (
        <>
            {headerGroups.map((hg) => (
                <TableRow key={hg.id}>
                    {hg.headers.map((header) => {
                        const isSortable = header.column.getCanSort()
                        const sortState = header.column.getIsSorted()
                        let tooltipMessage = ""

                        if (header.id === "date") tooltipMessage = "Stock date"
                        else if (header.id === "averageScore") tooltipMessage = "Average final score"
                        else tooltipMessage = header.column.columnDef.header?.toString() ?? ""

                        if (isSortable) {
                            tooltipMessage += sortState === "asc"
                                ? " — Sorted ascending, tap to toggle"
                                : sortState === "desc"
                                    ? " — Sorted descending, tap to toggle"
                                    : " — Tap to sort"
                        }

                        return (
                            <TableHead
                                key={header.id}
                                onClick={() => header.column.toggleSorting()}
                                className="cursor-pointer select-none"
                            >
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div>{flexRender(header.column.columnDef.header, header.getContext())}</div>
                                    </TooltipTrigger>
                                    <TooltipContent className="text-center">
                                        {tooltipMessage}
                                    </TooltipContent>
                                </Tooltip>
                            </TableHead>
                        )
                    })}
                    <TableHead>Actions</TableHead>
                </TableRow>
            ))}
        </>
    )
}
