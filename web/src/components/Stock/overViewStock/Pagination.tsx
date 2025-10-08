import React from "react";
import { Button } from "../../ui/button";
import { Table as TanStackTableInstance } from "@tanstack/react-table";

interface PaginationProps<T> {
    table: TanStackTableInstance<T>;
}

function Pagination<T>({ table }: PaginationProps<T>) {
    return (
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
    );
}

export default Pagination;