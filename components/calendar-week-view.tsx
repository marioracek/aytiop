
"use client"

import * as React from "react"
import { UnifiedItem, isEventPast } from "@/lib/unified-data"
import { getGoogleColorClasses, getGoogleColorHex } from "@/lib/google-calendar-colors"
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

interface WeekViewProps {
    items: UnifiedItem[]
    currentDate: Date
    startOfWeek: "monday" | "sunday"
    onViewChange: (view: "month" | "week") => void
    onSelectEvent: (item: UnifiedItem) => void
}

const getDayNames = (startOfWeek: "monday" | "sunday") => {
    return startOfWeek === "monday"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
}

const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

// Logic helpers
const getBaseId = (id: string) => {
    // format: "eventId-0", "eventId-1" -> "eventId"
    const parts = id.split("-")
    if (parts.length > 1 && !isNaN(Number(parts[parts.length - 1]))) {
        parts.pop()
        return parts.join("-")
    }
    return id
}

// Internal type for rendering
type RenderSlot =
    | { type: 'spacer' }
    | { type: 'event'; item: UnifiedItem; isStart: boolean; isEnd: boolean; isMultiDay: boolean; span: number; baseId: string }

export function WeekView({ items, currentDate, startOfWeek, onViewChange, onSelectEvent }: WeekViewProps) {
    const router = useRouter()
    const [isRefreshing, setIsRefreshing] = React.useState(false)

    const handleRefresh = () => {
        setIsRefreshing(true)
        router.refresh()
        setTimeout(() => setIsRefreshing(false), 1000)
    }

    const daysHeader = getDayNames(startOfWeek)

    // Calculate start of the week
    const getStartOfWeekDate = React.useCallback((date: Date) => {
        const d = new Date(date)
        const day = d.getDay()
        const diff = d.getDate() - day + (startOfWeek === "monday" ? (day === 0 ? -6 : 1) : 0)
        return new Date(d.setDate(diff))
    }, [startOfWeek])

    const startOfCurrentWeek = React.useMemo(() => getStartOfWeekDate(currentDate), [currentDate, getStartOfWeekDate])

    // Generate the 7 days of the week
    const weekDates = React.useMemo(() => {
        return Array.from({ length: 7 }).map((_, i) => {
            const d = new Date(startOfCurrentWeek)
            d.setDate(d.getDate() + i)
            return d
        })
    }, [startOfCurrentWeek])

    const changeWeek = (offset: number) => {
        const newDate = new Date(currentDate)
        newDate.setDate(newDate.getDate() + (offset * 7))
        const y = newDate.getFullYear()
        const m = String(newDate.getMonth() + 1).padStart(2, '0')
        const d = String(newDate.getDate()).padStart(2, '0')

        router.push(`/dashboard?date=${y}-${m}-${d}&view=week`)
        router.refresh()
    }

    const handleToday = () => {
        const now = new Date()
        const y = now.getFullYear()
        const m = String(now.getMonth() + 1).padStart(2, '0')
        const d = String(now.getDate()).padStart(2, '0')
        router.push(`/dashboard?date=${y}-${m}-${d}&view=week`)
        router.refresh()
    }

    // --- SLOTTING ALGORITHM ---
    const dayRenderData: RenderSlot[][] = React.useMemo(() => {
        const weekStart = new Date(weekDates[0])
        weekStart.setHours(0, 0, 0, 0)

        const weekEnd = new Date(weekDates[6])
        weekEnd.setHours(23, 59, 59, 999)

        // 1. Filter items in this week
        const relevantItems = items.filter(item => {
            const d = new Date(item.date)
            return d.getTime() >= weekStart.getTime() && d.getTime() <= weekEnd.getTime()
        })

        // 2. Group by Base ID
        const groups = new Map<string, UnifiedItem[]>()
        relevantItems.forEach(item => {
            const baseId = getBaseId(item.id)
            if (!groups.has(baseId)) groups.set(baseId, [])
            groups.get(baseId)!.push(item)
        })

        // 3. Create Event Objects
        const eventsToSort = Array.from(groups.values()).map(groupItems => {
            const dayIndices = groupItems.map(item => {
                const itemDate = new Date(item.date)
                itemDate.setHours(0, 0, 0, 0)

                // Ensure weekStart is midnight
                const ws = new Date(weekStart)
                ws.setHours(0, 0, 0, 0)

                const diff = Math.round((itemDate.getTime() - ws.getTime()) / (1000 * 3600 * 24))



                return diff
            })
            const startIdx = Math.min(...dayIndices)
            const endIdx = Math.max(...dayIndices)
            const duration = endIdx - startIdx + 1
            const rep = groupItems[0]

            return {
                baseId: getBaseId(rep.id),
                startIdx,
                endIdx,
                duration,
                rep,
                items: groupItems
            }
        })

        // 4. Sort
        eventsToSort.sort((a, b) => {
            if (a.duration !== b.duration) return b.duration - a.duration // Longest first
            if (a.startIdx !== b.startIdx) return a.startIdx - b.startIdx // Earliest start day first
            // Same duration, same start day -> Sort by time
            const timeA = new Date(a.rep.originalStart || a.rep.date).getTime()
            const timeB = new Date(b.rep.originalStart || b.rep.date).getTime()
            // Debug sorting
            // console.log(`Comparing ${a.rep.title} (${timeA}) vs ${b.rep.title} (${timeB}) -> ${timeA - timeB}`)

            return timeA - timeB
        })

        // 5. Assign Rows
        const grid: (string | null)[][] = []

        eventsToSort.forEach(ev => {
            let rowIndex = 0
            while (true) {
                if (!grid[rowIndex]) grid[rowIndex] = new Array(7).fill(null)

                let isFree = true
                for (let c = ev.startIdx; c <= ev.endIdx; c++) {
                    if (grid[rowIndex][c] !== null) {
                        isFree = false
                        break
                    }
                }

                if (isFree) {
                    for (let c = ev.startIdx; c <= ev.endIdx; c++) {
                        grid[rowIndex][c] = ev.baseId
                    }
                    break
                }
                rowIndex++
            }
        })

        // 6. Build Render Data
        const maxRows = grid.length
        return new Array(7).fill(null).map((_, colIdx) => {
            const slots: RenderSlot[] = []
            for (let r = 0; r < maxRows; r++) {
                const baseId = grid[r] ? grid[r][colIdx] : null
                if (baseId) {
                    const evData = eventsToSort.find(e => e.baseId === baseId)!
                    const isStartVisual = colIdx === evData.startIdx
                    const isEndVisual = colIdx === evData.endIdx

                    // Find specific item for this day
                    const currentDayDate = new Date(weekStart)
                    currentDayDate.setDate(weekStart.getDate() + colIdx)
                    // Match by date
                    const specificItem = evData.items.find(i =>
                        i.date.getDate() === currentDayDate.getDate() &&
                        i.date.getMonth() === currentDayDate.getMonth()
                    ) || evData.rep

                    slots.push({
                        type: 'event',
                        item: specificItem,
                        isStart: isStartVisual,
                        isEnd: isEndVisual,
                        isMultiDay: evData.rep.isMultiDay || false,
                        span: evData.duration,
                        baseId
                    })
                } else {
                    slots.push({ type: 'spacer' })
                }
            }
            return slots
        })

    }, [weekDates, items])



    return (
        <div className="bg-slate-50 flex flex-col h-full min-h-[500px]">
            {/* Header */}
            <div className="flex items-center justify-between p-4 flex-none">
                <div className="flex gap-2 bg-slate-200 p-1 rounded-md text-xs font-medium">
                    <button onClick={() => onViewChange("month")} className="px-3 py-1 text-slate-600 hover:text-slate-800">Month</button>
                    <button className="px-3 py-1 bg-white shadow-sm rounded-sm text-blue-700">Week</button>
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={handleToday} className="text-sm font-medium text-slate-600 hover:text-slate-900 border px-3 py-1 rounded bg-white hover:bg-slate-50 transition shadow-sm">
                        Today
                    </button>
                    <h2 className="text-lg font-semibold text-slate-700">
                        {weekDates[0].toLocaleDateString("en-GB", { month: 'short', day: 'numeric' })} - {weekDates[6].toLocaleDateString("en-GB", { month: 'short', day: 'numeric', year: 'numeric' })}
                    </h2>
                </div>

                <div className="flex gap-2">
                    <button onClick={handleRefresh} className="p-2 hover:bg-slate-200 rounded-full text-slate-600">
                        <RefreshCw size={20} className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                    <button onClick={() => changeWeek(-1)} className="p-2 hover:bg-slate-200 rounded-full text-slate-600">
                        <ChevronLeft size={20} />
                    </button>
                    <button onClick={() => changeWeek(1)} className="p-2 hover:bg-slate-200 rounded-full text-slate-600">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Grid Header */}
            <div className="grid grid-cols-7 gap-2 px-2 pb-2 text-xs font-semibold text-slate-500 text-center flex-none">
                {weekDates.map((d, i) => (
                    <div key={i}>
                        {daysHeader[i]}
                        <span className={`ml-1 ${d.toDateString() === new Date().toDateString() ? 'text-blue-600 bg-blue-100 px-1 rounded' : 'text-slate-400 font-normal'}`}>
                            {d.getDate()}
                        </span>
                    </div>
                ))}
            </div>

            {/* Grid Body */}
            <div className="grid grid-cols-7 flex-1 overflow-y-auto min-h-0 px-2 py-2 gap-2">
                {weekDates.map((d, colIdx) => {
                    const isToday = d.toDateString() === new Date().toDateString()
                    const slots = dayRenderData[colIdx]

                    return (
                        <div key={colIdx} style={{ zIndex: 20 - colIdx }} className={`rounded-lg shadow-sm p-1 border border-slate-100 ${isToday ? 'bg-blue-50/50 ring-1 ring-blue-200' : 'bg-white'}`}>
                            <div className="flex flex-col gap-2 pb-4">
                                {slots.map((slot: RenderSlot, sIdx: number) => {
                                    if (slot.type === 'spacer') {
                                        return <div key={sIdx} className="h-14" />
                                    }

                                    const item = slot.item
                                    const isGoogle = item.source === 'google'
                                    const isMulti = slot.isMultiDay

                                    // Check if past
                                    const isPast = isEventPast(item)

                                    if (isMulti && !slot.isStart) {
                                        // Placeholder for visual spacing of spanned event
                                        return <div key={sIdx} className="h-14 opacity-0 pointer-events-none" />
                                    }

                                    let roundedClass = 'rounded-md'
                                    let marginClass = 'mx-0'
                                    let style: React.CSSProperties = {}

                                    if (isMulti) {
                                        const weekEnd = weekDates[6]
                                        weekEnd.setHours(23, 59, 59, 999)
                                        const weekStart = weekDates[0]
                                        weekStart.setHours(0, 0, 0, 0)

                                        // Check boundary logic
                                        const startsInThisView = slot.isStart
                                        const endsInThisView = slot.isEnd

                                        const roundL = startsInThisView
                                        const roundR = endsInThisView

                                        if (roundL && roundR) roundedClass = 'rounded-md'
                                        else if (roundL) roundedClass = 'rounded-l-md rounded-r-none'
                                        else if (roundR) roundedClass = 'rounded-r-md rounded-l-none'
                                        else roundedClass = 'rounded-none'

                                        marginClass += ' relative z-10'
                                        if (roundL) marginClass += ' ml-0' // No margin

                                        // Width Calculation for spanning
                                        // GAP CORRECTION: 8px gap + 10px approx padding/border offset = 18px per jump
                                        if (slot.span && slot.span > 1) {
                                            // calc(span*100% + (span-1)*18px)
                                            let widthCalc = `calc(${slot.span * 100}% + ${(slot.span - 1) * 18}px`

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

                                    // Determine colors
                                    let colorClasses = ""
                                    if (isGoogle) {
                                        colorClasses = getGoogleColorClasses(item.colorId)
                                        colorClasses += " border"
                                    } else if (item.source === 'outlook') {
                                        colorClasses = "bg-cyan-100 text-cyan-800 border-cyan-200 border"
                                    } else {
                                        // Task: TickTick consistency - Blue-100
                                        colorClasses = "bg-blue-100 text-blue-800 border-blue-200 border"
                                    }

                                    if (isPast) {
                                        colorClasses += " opacity-60"
                                    }

                                    return (
                                        <div key={item.id}
                                            style={style}
                                            onClick={() => onSelectEvent(item)}
                                            className={`text-xs px-2 py-1 h-14 flex flex-col justify-center transition hover:brightness-95 cursor-pointer shadow-sm ${roundedClass} ${marginClass} ${colorClasses} ${!isMulti ? 'truncate' : ''}`}
                                        >
                                            {!item.allDay && (
                                                <div className="text-[10px] opacity-80 font-mono mb-0.5">
                                                    {formatTime(new Date(item.originalStart || item.date))}
                                                </div>
                                            )}
                                            <div className={`line-clamp-2 leading-tight ${item.status === 'done' ? 'line-through opacity-70' : ''}`}>
                                                {item.title}
                                            </div>
                                        </div>
                                    )
                                })}

                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
