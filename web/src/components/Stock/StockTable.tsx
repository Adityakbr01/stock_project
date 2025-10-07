"use client"

import {
    ColumnDef,
    ColumnFiltersState,
    FilterFn,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow
} from "@/components/ui/table"
import { TooltipProvider } from "@/components/ui/tooltip"
import { motion } from "framer-motion"
import { Edit3, Eye, MoreHorizontal, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/ConfirmDialog"
import { MotionButton } from "@/components/motion-button"
import { Slider } from "../ui/slider"
import { Stock, columns as baseColumns, stocks } from "./stock-data"
import { StockTableHeader } from "./StockTableHeader"
import toast from "react-hot-toast"

// Custom filter function for score range [min, max]
const scoreRangeFilter: FilterFn<Stock> = (row, columnId, filterValue) => {
    const [min, max] = filterValue as [number | undefined, number | undefined]
    const v = row.getValue(columnId) as number
    if (min != null && v < min) return false
    if (max != null && v > max) return false
    return true
}

// Debounce hook
function useDebounce<T>(value: T, delay = 300): T {
    const [debounced, setDebounced] = React.useState(value)
    React.useEffect(() => {
        const handler = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(handler)
    }, [value, delay])
    return debounced
}

export function StockTable() {
    const [scoreRange, setScoreRange] = React.useState<[number, number]>([0, 5])
    const debouncedScoreRange = useDebounce(scoreRange, 300)

    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [showConfirm, setShowConfirm] = React.useState(false)
    const [stockToDelete, setStockToDelete] = React.useState<Stock | null>(null)


    // Extend baseColumns with date column, override averageScore filter
    const columns: ColumnDef<Stock>[] = [
        {
            accessorKey: "date",
            id: "date", // explicitly define id to avoid duplicate keys
            header: "Date",
            cell: ({ row }) => <span>{row.getValue("date") as string}</span>,
            enableColumnFilter: true,
        },
        ...baseColumns.map((col) => {
            if ("accessorKey" in col && col.accessorKey === "averageScore") {
                return { ...col, filterFn: scoreRangeFilter } as ColumnDef<Stock>
            }
            return col
        }),
    ]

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
    })

    React.useEffect(() => {
        table.getColumn("averageScore")?.setFilterValue(debouncedScoreRange)
    }, [debouncedScoreRange, table])

    const handleDeleteStock = (stock: Stock) => {
        setStockToDelete(stock)
        setShowConfirm(true)
    }

    const confirmDelete = () => {
        if (stockToDelete) {
            console.log("Deleting:", stockToDelete.symbol)
            setShowConfirm(false)
            setStockToDelete(null)
        }
    }

    const uniqueSectors = React.useMemo(() => Array.from(new Set(stocks.map((s) => s.sector))).filter(Boolean), [])
    const uniqueIndustries = React.useMemo(() => Array.from(new Set(stocks.map((s) => s.industry))).filter(Boolean), [])
    const uniqueSegments = React.useMemo(() => Array.from(new Set(stocks.map((s) => s.segment))).filter(Boolean), [])

    return (
        <TooltipProvider>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full min-h-screen md:p-6 pt-10"
            >
                <CardHeader className="flex justify-between items-center pb-4">
                    <div>
                        <CardTitle className="text-2xl">Stocks Dashboard</CardTitle>
                        <CardDescription>Filter, sort, and view your stocks</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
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
                                {uniqueSectors.map((sector) => (
                                    <SelectItem key={`sector-${sector}`} value={sector}>{sector}</SelectItem>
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
                                {uniqueIndustries.map((ind) => (
                                    <SelectItem key={`industry-${ind}`} value={ind}>{ind}</SelectItem>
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
                                {uniqueSegments.map((seg) => (
                                    <SelectItem key={`segment-${seg}`} value={seg}>{seg}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Score Range Slider */}
                        <div className="flex flex-col w-40">
                            <div className="flex items-center">
                                <label className="text-sm mb-1">Score range:  <div className="text-sm flex-nowrap inline">
                                    {scoreRange[0]} — {scoreRange[1]}
                                </div></label>
                            </div>
                            <Slider
                                value={scoreRange}
                                onValueChange={(val: [number, number]) => setScoreRange(val as [number, number])}
                                max={5}
                                step={0.01}
                            >

                            </Slider>

                        </div>

                        <MotionButton onClick={() => toast.success("Stock added")}>Add Stock</MotionButton>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto rounded-md">
                        <Table>
                            <TableHeader>
                                <StockTableHeader headerGroups={table.getHeaderGroups()} />
                            </TableHeader>


                            <TableBody>
                                {table.getRowModel().rows.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow key={row.id}>
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={`${cell.id}-${row.id}`}>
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
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
                                                            <Edit3 className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-red-500"
                                                            onClick={() => handleDeleteStock(row.original as Stock)}
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={columns.length + 1} className="text-center p-4 h-screen">
                                            No stocks found
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    <div className="flex justify-end space-x-2 py-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Next
                        </Button>
                    </div>
                </CardContent>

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
    )
}
