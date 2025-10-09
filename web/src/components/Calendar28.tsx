"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

// Format for user display: yyyy.mm.dd
function formatDisplayDate(date: Date | undefined) {
    if (!date) return ""
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")
    return `${yyyy}.${mm}.${dd}`
}

// Format for API: yyyy-mm-dd
function formatApiDate(date: Date | undefined) {
    if (!date) return ""
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")
    return `${yyyy}-${mm}-${dd}`
}

export function Calendar28({
    value,
    onChange,
}: {
    value: string
    onChange: (apiDate: string) => void
}) {
    const parseInputValue = (val: string) => {
        const parts = val.split(".").map((p) => parseInt(p, 10))
        if (parts.length === 3) {
            const [yyyy, mm, dd] = parts
            const d = new Date(yyyy, mm - 1, dd)
            if (!isNaN(d.getTime())) return d
        }
        return undefined
    }

    const [open, setOpen] = React.useState(false)
    const [date, setDate] = React.useState<Date | undefined>(
        parseInputValue(value)
    )
    const [month, setMonth] = React.useState<Date | undefined>(date)
    const [inputValue, setInputValue] = React.useState(formatDisplayDate(date))

    return (
        <div className="flex flex-col gap-3 w-48">
            <Label htmlFor="date" className="px-1">Select Date</Label>
            <div className="relative flex gap-2">
                <Input
                    id="date"
                    value={inputValue}
                    placeholder="yyyy.mm.dd"
                    className="bg-background pr-10"
                    onChange={(e) => {
                        setInputValue(e.target.value)
                        const d = parseInputValue(e.target.value)
                        if (d) {
                            setDate(d)
                            setMonth(d)
                            onChange(formatApiDate(d))
                        }
                    }}
                />
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            id="date-picker"
                            variant="ghost"
                            className="absolute top-1/2 right-2 h-6 w-6 -translate-y-1/2 p-0"
                        >
                            <CalendarIcon className="h-4 w-4" />
                            <span className="sr-only">Select date</span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="w-auto overflow-hidden p-0"
                        align="end"
                        alignOffset={-8}
                        sideOffset={10}
                    >
                        <Calendar
                            mode="single"
                            selected={date}
                            captionLayout="dropdown"
                            month={month}
                            onMonthChange={setMonth}
                            onSelect={(d) => {
                                setDate(d)
                                setMonth(d)
                                setInputValue(formatDisplayDate(d))
                                setOpen(false)
                                onChange(formatApiDate(d))
                            }}
                        />
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    )
}
