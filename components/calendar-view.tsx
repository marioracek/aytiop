
"use client"


import * as React from "react"
import { UnifiedItem, isEventPast } from "@/lib/unified-data"
import { getGoogleColorClasses, getGoogleColorHex } from "@/lib/google-calendar-colors"
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"
import { WeekView } from "./calendar-week-view"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { EventDetailModal } from "./event-detail-modal"

// Helper to format time
const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

// Day Popup Component
function DayPopup({ date, items, trigger, onSelectEvent }: { date: Date, items: UnifiedItem[], trigger: React.ReactNode, onSelectEvent: (item: UnifiedItem) => void }) {
    // Filter items for this specific day
    const dayItems = items.filter(item => {
        const itemDate = new Date(item.date)
        return itemDate.getDate() === date.getDate() &&
            itemDate.getMonth() === date.getMonth() &&
            itemDate.getFullYear() === date.getFullYear()
    })
    // Also include multi-day events that span over this day?
    // The `items` passed to CalendarView are "UnifiedItem[]".
    // Wait, unified-data.ts ALREADY expands multi-day events into individual daily items!
    // See `mergeData` -> `daysCount` loop.
    // So distinct items exist for each day.
    // So simple filter by date is correct!

    // Sort? They should be sorted by time or priority?
    // Sort dayItems by time
    dayItems.sort((a, b) => {
        const timeA = new Date(a.originalStart || a.date).getTime()
        const timeB = new Date(b.originalStart || b.date).getTime()
        return timeA - timeB
    })

    return (
        <Dialog>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent className="max-w-sm max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-center">
                        <div className="text-sm font-normal text-slate-500 uppercase tracking-widest">{date.toLocaleDateString(undefined, { weekday: 'short' })}</div>
                        <div className="text-3xl font-light">{date.getDate()}</div>
                    </DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-2 mt-4">
                    {dayItems.length === 0 ? (
                        <p className="text-center text-slate-500 py-4">No events</p>
                    ) : (
                        dayItems.map(item => {
                            let colorClasses = ""
                            if (item.source === 'google') {
                                colorClasses = getGoogleColorClasses(item.colorId) + " border"
                            } else if (item.source === 'outlook') {
                                colorClasses = "bg-cyan-100 text-cyan-800 border-cyan-200 border"
                            } else {
                                colorClasses = "bg-[#8ab4f8]/50 text-slate-900 border-[#8ab4f8]/50 border"
                            }


                            // Past check
                            const isPast = isEventPast(item)

                            if (isPast) colorClasses += " opacity-40"

                            return (
                                <div key={item.id}
                                    onClick={() => onSelectEvent(item)}
                                    className={`text-sm p-3 rounded-md flex flex-col gap-1 cursor-pointer transition hover:opacity-80 ${colorClasses}`}>
                                    <div className="font-semibold flex items-center">
                                        {!item.allDay && <span className="text-xs opacity-75 font-mono mr-2">{formatTime(new Date(item.originalStart || item.date))}</span>}
                                        <span>{item.title}</span>
                                    </div>
                                    <div className="text-xs opacity-70 flex justify-between">
                                        <span>
                                            {item.source === 'google' ? 'Google Calendar' : (item.source === 'outlook' ? 'Outlook' : 'TickTick')}
                                        </span>
                                        {item.status === 'done' && <span>Done</span>}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
interface CalendarViewProps {
    items: UnifiedItem[]
    currentDate: Date
    startOfWeek: "monday" | "sunday"
    initialView?: "month" | "week"
}

// Helper to generate day names
const getDayNames = (startOfWeek: "monday" | "sunday") => {
    return startOfWeek === "monday"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
}

// Internal Month View Component
function MonthView({ items, currentDate, startOfWeek, onViewChange, onSelectEvent }: {
    items: UnifiedItem[],
    currentDate: Date,
    startOfWeek: "monday" | "sunday",
    onViewChange: (v: "week" | "month") => void,
    onSelectEvent: (item: UnifiedItem) => void
}) {

    const router = useRouter()
    const [isRefreshing, setIsRefreshing] = React.useState(false)

    const handleRefresh = () => {
        setIsRefreshing(true)
        router.refresh()
        setTimeout(() => setIsRefreshing(false), 1000)
    }

    const daysHeader = getDayNames(startOfWeek)

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate()
    }

    const getFirstDayOfMonth = (year: number, month: number) => {
        const day = new Date(year, month, 1).getDay()
        // adjust for monday start (Sun=0 -> 6, Mon=1 -> 0, etc.)
        if (startOfWeek === "monday") {
            return day === 0 ? 6 : day - 1
        }
        return day
    }

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const daysInMonth = getDaysInMonth(year, month)
    const firstDay = getFirstDayOfMonth(year, month)

    const changeMonth = (offset: number) => {
        const newDate = new Date(year, month + offset, 1)
        const y = newDate.getFullYear()
        const m = String(newDate.getMonth() + 1).padStart(2, '0')

        router.push(`/dashboard?date=${y}-${m}&view=month`)
        router.refresh()
    }

    const prevMonth = (e: React.MouseEvent) => {
        e.preventDefault()
        changeMonth(-1)
    }
    const nextMonth = (e: React.MouseEvent) => {
        e.preventDefault()
        changeMonth(1)
    }

    const handleToday = () => {
        const now = new Date()
        const y = now.getFullYear()
        const m = String(now.getMonth() + 1).padStart(2, '0')
        const d = String(now.getDate()).padStart(2, '0')
        router.push(`/dashboard?date=${y}-${m}-${d}&view=month`)
        router.refresh()
    }

    // --- Slotting Algorithm Helpers ---

    const getBaseId = (id: string) => {
        // format: "eventId-0", "eventId-1" -> "eventId"
        // But some IDs might not have dash (TickTick single tasks).
        // Google events expanding logic adds "-X".
        const parts = id.split("-")
        // If last part is number, pop it.
        if (parts.length > 1 && !isNaN(Number(parts[parts.length - 1]))) {
            parts.pop()
            return parts.join("-")
        }
        return id
    }

    // Generate all days for the view (including pads)
    const calendarDays = React.useMemo(() => {
        const days: Date[] = []
        // Empty cells for days before the 1st
        for (let i = 0; i < firstDay; i++) {
            const d = new Date(year, month, 1)
            d.setDate(d.getDate() - (firstDay - i))
            days.push(d)
        }
        // Actual days
        for (let d = 1; d <= daysInMonth; d++) {
            days.push(new Date(year, month, d))
        }
        // Pad end
        const totalSlots = Math.ceil(days.length / 7) * 7
        const remaining = totalSlots - days.length
        for (let i = 1; i <= remaining; i++) {
            days.push(new Date(year, month + 1, i))
        }
        return days
    }, [year, month, daysInMonth, firstDay])

    // Chunk into Weeks
    const weeks = React.useMemo(() => {
        const chunks = []
        for (let i = 0; i < calendarDays.length; i += 7) {
            chunks.push(calendarDays.slice(i, i + 7))
        }
        return chunks
    }, [calendarDays])

    // For each week, calculate slots
    const renderedWeeks = React.useMemo(() => {
        return weeks.map(weekDays => {
            const weekStart = weekDays[0]
            const weekEnd = weekDays[6]
            weekEnd.setHours(23, 59, 59, 999)

            // 1. Filter items in this week
            const relevantItems = items.filter(item => {
                const d = item.date
                return d >= weekStart && d <= weekEnd
            })

            // 2. Group by Base ID to identify multi-day segments in this week
            const groups = new Map<string, UnifiedItem[]>()
            relevantItems.forEach(item => {
                const baseId = getBaseId(item.id)
                if (!groups.has(baseId)) groups.set(baseId, [])
                groups.get(baseId)!.push(item)
            })

            // 3. Create "Event Objects" for slotting
            // We need to know: start index (0-6) and duration in this week
            const eventsToSort = Array.from(groups.values()).map(groupItems => {
                // Find min day index
                const dayIndices = groupItems.map(item => {
                    // diff in days from weekStart
                    const diff = Math.floor((item.date.getTime() - weekStart.getTime()) / (1000 * 3600 * 24))
                    return diff
                })
                const startIdx = Math.min(...dayIndices)
                const endIdx = Math.max(...dayIndices)
                const duration = endIdx - startIdx + 1

                // Effective item to use for rendering (usually the first one found or we pick one)
                // We will render 'slots' which are arrays of 7. 
                // Using the first item for properties
                const rep = groupItems[0]

                return {
                    baseId: getBaseId(rep.id),
                    startIdx, // 0-6
                    endIdx,   // 0-6
                    duration,
                    rep,
                    items: groupItems
                }
            })

            // 4. Sort: Multi-day first (longest duration first), then early start time
            eventsToSort.sort((a, b) => {
                if (a.duration !== b.duration) return b.duration - a.duration // Longest first
                if (a.startIdx !== b.startIdx) return a.startIdx - b.startIdx // Earliest start day first
                // Same duration, same start day -> Sort by time
                const timeA = new Date(a.rep.originalStart || a.rep.date).getTime()
                const timeB = new Date(b.rep.originalStart || b.rep.date).getTime()
                return timeA - timeB
            })

            // 5. Assign Rows
            // grid[row][col] = eventId
            const grid: (string | null)[][] = []

            const eventRowMap = new Map<string, number>() // eventBaseId -> row index

            eventsToSort.forEach(ev => {
                let rowIndex = 0
                while (true) {
                    if (!grid[rowIndex]) grid[rowIndex] = new Array(7).fill(null)

                    // Check if space is free
                    let isFree = true
                    for (let c = ev.startIdx; c <= ev.endIdx; c++) {
                        if (grid[rowIndex][c] !== null) {
                            isFree = false
                            break
                        }
                    }

                    if (isFree) {
                        // Place it
                        for (let c = ev.startIdx; c <= ev.endIdx; c++) {
                            grid[rowIndex][c] = ev.baseId
                        }
                        eventRowMap.set(ev.baseId, rowIndex)
                        break
                    }
                    rowIndex++
                }
            })

            // 6. Build the render structure per day
            // We want 'slots' per day. 
            // daySlots[dayIndex] = [ { item: ..., isStart, isEnd, isSpacer } ]
            const maxRows = grid.length
            const dayRenderData = new Array(7).fill(null).map((_, colIdx) => {
                const slots = []
                for (let r = 0; r < maxRows; r++) {
                    const baseId = grid[r] ? grid[r][colIdx] : null
                    if (baseId) {
                        // It's an event. Is it the start of the event IN THIS WEEK?
                        const evData = eventsToSort.find(e => e.baseId === baseId)!
                        const isStartVisual = (colIdx === evData.startIdx)
                        const isEndVisual = (colIdx === evData.endIdx)

                        // We need the specific UnifiedItem for this day to perform actions/links
                        // But for multi-day, we only strictly need one Rep if we rendering a bar?
                        // Actually, unified-data creates separate items per day.
                        // We should try to find the item corresponds to this specific date if possible.
                        // Correct: evData.items has all items for this week.
                        // Find the one matching this colIdx (date)
                        const currentDayDate = new Date(weekStart)
                        currentDayDate.setDate(weekStart.getDate() + colIdx)
                        const specificItem = evData.items.find(i => i.date.getDate() === currentDayDate.getDate()) || evData.rep

                        slots.push({
                            type: 'event',
                            item: specificItem,
                            isStart: isStartVisual,
                            isEnd: isEndVisual,
                            isMultiDay: evData.rep.isMultiDay,
                            span: evData.duration, // Pass duration for width calc
                            baseId
                        })
                    } else {
                        slots.push({ type: 'spacer' })
                    }
                }
                return slots
            })

            return { days: weekDays, dayRenderData }
        })
    }, [weeks, items])

    return (
        <div className="bg-slate-50 flex flex-col h-full rounded-2xl overflow-hidden border border-slate-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 flex-none bg-white border-b border-slate-100">
                <div className="flex gap-2 bg-slate-100 p-1 rounded-lg text-xs font-medium">
                    <button className="px-3 py-1 bg-white shadow-sm rounded-sm text-blue-700">Month</button>
                    <button onClick={() => onViewChange("week")} className="px-3 py-1 text-slate-600 hover:text-slate-800">Week</button>
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={handleToday} className="text-sm font-medium text-slate-600 hover:text-slate-900 border px-3 py-1 rounded bg-white hover:bg-slate-50 transition shadow-sm">
                        Today
                    </button>
                    <h2 className="text-lg font-semibold text-slate-700">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h2>
                </div>

                <div className="flex gap-2">
                    <button onClick={handleRefresh} className="p-2 hover:bg-slate-200 rounded-full text-slate-600">
                        <RefreshCw size={20} className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                    <button onClick={prevMonth} className="p-2 hover:bg-slate-200 rounded-full text-slate-600">
                        <ChevronLeft size={20} />
                    </button>
                    <button onClick={nextMonth} className="p-2 hover:bg-slate-200 rounded-full text-slate-600">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-auto">
                <div className="min-w-[800px]">
                    {/* Day Names Header */}
                    <div className="grid grid-cols-7 gap-2 px-2 pb-2 text-center text-xs font-semibold text-slate-500 pt-2">
                        {daysHeader.map(d => <div key={d}>{d}</div>)}
                    </div>

                    <div className="flex flex-col gap-2 px-2 pb-2">
                        {renderedWeeks.map((week, wIdx) => (
                            <div key={wIdx} className="grid grid-cols-7 gap-2 min-h-[120px]">
                                {week.days.map((d, dIdx) => {
                                    const isToday = new Date().toDateString() === d.toDateString()
                                    const isCurrentMonth = d.getMonth() === month
                                    const slots = week.dayRenderData[dIdx]

                                    return (
                                        <div key={dIdx} style={{ zIndex: 20 - dIdx }} className={`rounded-lg shadow-sm p-1 border border-slate-100 ${isToday ? 'bg-blue-50/50 ring-1 ring-blue-200' : 'bg-white'} ${!isCurrentMonth ? 'bg-slate-50' : ''}`}>
                                            <div className={`text-xs p-1 mb-1 text-center font-medium ${isToday ? 'text-blue-600' : (!isCurrentMonth ? 'text-slate-300' : 'text-slate-500')}`}>
                                                {d.getDate()}
                                            </div>
                                            <div className="flex flex-col gap-[2px] pb-2 relative">
                                                {(() => {
                                                    const MAX_DISPLAY = 4

                                                    let lastEventIndex = -1
                                                    slots.forEach((s, i) => { if (s.type === 'event') lastEventIndex = i })

                                                    let itemsToShow = slots
                                                    let showMore = false
                                                    let moreCount = 0

                                                    if (lastEventIndex >= MAX_DISPLAY) {
                                                        itemsToShow = slots.slice(0, MAX_DISPLAY - 1)
                                                        showMore = true
                                                        const hiddenSlots = slots.slice(MAX_DISPLAY - 1)
                                                        moreCount = hiddenSlots.filter(s => s.type === 'event').length
                                                    } else {
                                                        itemsToShow = slots.slice(0, MAX_DISPLAY)
                                                    }

                                                    return (
                                                        <>
                                                            {itemsToShow.map((slot, sIdx) => {
                                                                if (slot.type === 'spacer') {
                                                                    return <div key={sIdx} className="h-[22px]" />
                                                                }

                                                                const item = slot.item!
                                                                const isGoogle = item.source === 'google'
                                                                const isMulti = slot.isMultiDay

                                                                if (isMulti && !slot.isStart) {
                                                                    return <div key={sIdx} className="h-[22px] opacity-0 pointer-events-none" />
                                                                }

                                                                // Check if past
                                                                const isPast = isEventPast(item)

                                                                let roundedClass = 'rounded-md'
                                                                let marginClass = 'mx-0'
                                                                let style: React.CSSProperties = {}

                                                                if (isMulti) {
                                                                    const weekEnd = week.days[6]
                                                                    weekEnd.setHours(23, 59, 59, 999)
                                                                    const weekStart = week.days[0]
                                                                    weekStart.setHours(0, 0, 0, 0)

                                                                    const originalStart = item.originalStart ? new Date(item.originalStart) : null
                                                                    const originalEnd = item.originalEnd ? new Date(item.originalEnd) : null

                                                                    const startsInThisWeek = originalStart ? originalStart >= weekStart : true
                                                                    const endsInThisWeek = originalEnd ? originalEnd.getTime() <= weekEnd.getTime() + 60000 : true

                                                                    const roundL = startsInThisWeek
                                                                    const roundR = endsInThisWeek

                                                                    if (roundL && roundR) roundedClass = 'rounded-md'
                                                                    else if (roundL) roundedClass = 'rounded-l-md rounded-r-none'
                                                                    else if (roundR) roundedClass = 'rounded-r-md rounded-l-none'
                                                                    else roundedClass = 'rounded-none'

                                                                    marginClass += ' relative z-10'
                                                                    if (roundL) marginClass += ' ml-0' // No margin in card feel

                                                                    if (slot.span && slot.span > 1) {
                                                                        // GAP CORRECTION: 8px gap (gap-2)
                                                                        // width = span * 100% + (span - 1) * 8px
                                                                        let widthCalc = `calc(${slot.span * 100}% + ${(slot.span - 1) * 8}px`

                                                                        // Adjust for visual padding? The card has p-1 (4px).
                                                                        // The container width is 100% of the cell content area.
                                                                        // The gap is outside the cell.
                                                                        // So width: 100% extends to end of content area.
                                                                        // Jumping the gap requires adding 8px PLUS padding of next cell?
                                                                        // No, the grid gap is space between the borders.
                                                                        // If I position relative to content box:
                                                                        // Cell 1 Content | Padding | Border | GAP | Border | Padding | Cell 2 Content
                                                                        // My div starts in Content 1.
                                                                        // To reach Content 2:
                                                                        // w = 100% (Cover Content 1) + Padding1 + Border1 + Gap + Border2 + Padding2 + 100% (Content 2)...
                                                                        // This is generic logic.
                                                                        // Actually visually, simpler: width = calc(N * 100% + (N-1) * (gap + 2*padding + 2*border))
                                                                        // Using Tailwind gap-2 = 8px. p-1 = 4px. border = 1px.
                                                                        // Extra space per jump = 8 + 4+4 + 1+1 = 18px.
                                                                        // So formula: (span-1) * 18px + span * 100% ??
                                                                        // Let's try conservative estimate: (span-1) * 8px (gap) + (span-1)*10px (padding/border approx) = 18px.

                                                                        widthCalc += ` + ${(slot.span - 1) * 18}px`

                                                                        let subtractPixels = 0
                                                                        if (roundL) subtractPixels += 0
                                                                        if (roundR) subtractPixels += 0

                                                                        if (subtractPixels > 0) {
                                                                            widthCalc += ` - ${subtractPixels}px`
                                                                        }
                                                                        widthCalc += ')'
                                                                        style = { width: widthCalc }
                                                                    } else {
                                                                        if (roundR) marginClass += ' mr-0'
                                                                    }
                                                                } else {
                                                                    marginClass += ' mx-0'
                                                                }

                                                                // determine colors
                                                                let colorClasses = ""
                                                                if (isGoogle) {
                                                                    colorClasses = getGoogleColorClasses(item.colorId)
                                                                    colorClasses += " border"
                                                                } else if (item.source === 'outlook') {
                                                                    colorClasses = "bg-cyan-100 text-cyan-800 border-cyan-200 border"
                                                                } else {
                                                                    colorClasses = "bg-blue-100 text-blue-800 border-blue-200 border"
                                                                }

                                                                if (isPast) {
                                                                    colorClasses += " opacity-60"
                                                                }

                                                                return (
                                                                    <div key={item.id}
                                                                        style={style}
                                                                        onClick={() => onSelectEvent(item)}
                                                                        className={`text-xs px-2 py-1 h-[22px] flex items-center transition hover:brightness-95 cursor-pointer shadow-sm ${roundedClass} ${marginClass} ${colorClasses} ${!isMulti ? 'truncate' : ''}`}
                                                                    >
                                                                        {!item.allDay && (
                                                                            <span className="text-[10px] opacity-80 font-mono mr-1 flex-shrink-0">
                                                                                {formatTime(new Date(item.originalStart || item.date))}
                                                                            </span>
                                                                        )}
                                                                        <span className={`truncate ${item.status === 'done' ? 'line-through opacity-70' : ''}`}>
                                                                            {item.title}
                                                                        </span>
                                                                    </div>
                                                                )
                                                            })}
                                                            {showMore && (
                                                                <DayPopup
                                                                    date={d}
                                                                    items={items}
                                                                    onSelectEvent={onSelectEvent}
                                                                    trigger={
                                                                        <button className="text-[10px] font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 w-full text-left px-2 h-[22px] rounded">
                                                                            {moreCount} more
                                                                        </button>
                                                                    }
                                                                />
                                                            )}
                                                        </>
                                                    )
                                                })()}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export function CalendarView({ items, currentDate, startOfWeek, initialView = "month" }: CalendarViewProps) {
    const router = useRouter()
    const [selectedEvent, setSelectedEvent] = React.useState<UnifiedItem | null>(null)

    const handleViewChange = (view: "month" | "week") => {
        // ... (existing)
    }

    // (Fixing handleViewChange reference since I'm rewriting the top part)
    // Actually simpler to just use replace_file_content for the whole return block/logic to be safe

    const handleViewChangeReal = (view: "month" | "week") => {
        const y = currentDate.getFullYear()
        const m = String(currentDate.getMonth() + 1).padStart(2, '0')
        const d = String(currentDate.getDate()).padStart(2, '0')
        router.push(`/dashboard?date=${y}-${m}-${d}&view=${view}`)
        router.refresh()
    }

    if (initialView === 'week') {
        return (
            <>
                <WeekView
                    items={items}
                    currentDate={currentDate}
                    startOfWeek={startOfWeek}
                    onViewChange={handleViewChangeReal}
                    onSelectEvent={setSelectedEvent}
                />
                <EventDetailModal
                    event={selectedEvent}
                    isOpen={!!selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                />
            </>
        )
    }

    return (
        <>
            <MonthView
                items={items}
                currentDate={currentDate}
                startOfWeek={startOfWeek}
                onViewChange={handleViewChangeReal}
                onSelectEvent={setSelectedEvent}
            />
            <EventDetailModal
                event={selectedEvent}
                isOpen={!!selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </>
    )
}
