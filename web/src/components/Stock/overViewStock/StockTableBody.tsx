"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Cell, flexRender, Table as ReactTable, Row } from "@tanstack/react-table";
import { Edit3, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { StockTableHeader } from "./StockTableHeader";
import { Stock } from "./types"; // import your Stock type here

interface StockTableBodyProps {
    table: ReactTable<Stock>;
    isLoading: boolean;
    handleDeleteStock: (stock: Stock) => void;
}



function StockTableBody({ table, isLoading, handleDeleteStock }: StockTableBodyProps) {
    console.log(table)
    return (
        <div className="overflow-x-auto rounded-md">
            <Table>
                <TableHeader>
                    <StockTableHeader headerGroups={table.getHeaderGroups()} />
                </TableHeader>

                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={table.getAllColumns().length + 1} className="text-center p-4">
                                Loading...
                            </TableCell>
                        </TableRow>
                    ) : table.getRowModel().rows.length ? (
                        table.getRowModel().rows.map((row: Row<Stock>) => (
                            <TableRow key={row.id}>
                                {row.getVisibleCells().map((cell: Cell<Stock, unknown>) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="p-1 rounded-full">
                                                <MoreHorizontal className="h-5 w-5" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem>
                                                <Eye className="mr-2 h-4 w-4" /> View
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Edit3 className="mr-2 h-4 w-4" /> Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                className="text-red-500"
                                                onClick={() => handleDeleteStock(row.original)}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={table.getAllColumns().length + 1} className="text-center p-4">
                                No stocks found
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}

export default StockTableBody;
