
import { CalendarEvent } from "./google-calendar"
import { TickTickTask } from "./ticktick"

export interface UnifiedItem {
    id: string
    title: string
    date: Date
    source: "google" | "ticktick" | "outlook"
    projectId?: string // Required for TickTick operations
    status?: "pending" | "done"
    link?: string
    priority?: number
    originalStart?: Date
    originalEnd?: Date
    isMultiDay?: boolean
    allDay?: boolean
    description?: string
    colorId?: string
    attendees?: { email: string, displayName?: string, responseStatus?: string }[]
    checklist?: { title: string, status: number, id: string }[]
}

export function mergeData(events: CalendarEvent[], tasks: TickTickTask[], outlookEvents: CalendarEvent[] = []): UnifiedItem[] {
    // Combine Google and Outlook events as they share the same structure (mostly)
    const allEvents = [...events, ...outlookEvents]

    const unifiedEvents: UnifiedItem[] = allEvents.flatMap((e) => {
        const items: UnifiedItem[] = []

        // Ensure start and end are Date objects
        const start = new Date(e.start)
        const end = new Date(e.end)

        // Calculate duration in days, handling all-day events correctly.
        // Google all-day events have start: YYYY-MM-DD, end: YYYY-MM-(DD+1)
        // We want to iterate from start until end (exclusive) for all-day.
        // For timed events, it's safer to just show it on days it touches.

        // Normalize to midnight for day iteration
        const current = new Date(start)
        current.setHours(0, 0, 0, 0)

        const endDate = new Date(end)
        endDate.setHours(0, 0, 0, 0) // Normalize end date too

        const isMultiDay = endDate.getTime() > current.getTime() + (24 * 60 * 60 * 1000) || (endDate.getDate() !== current.getDate())
        // Better check: if end > start + 1 day? 
        // Google defines end as exclusive. So 10th to 11th is 1 day. 10th to 12th is 2 days.
        const durationDays = (endDate.getTime() - current.getTime()) / (1000 * 3600 * 24)
        const isMultiDayEvent = durationDays > 1

        // If it's a timed event on the same day, start == end after normalization (if duration < 24h across midnight)
        // If it's single day all-day, start is day X, end is day X+1. Loop runs once.

        // Safety break to prevent infinite loops for bad data
        let daysCount = 0
        const MAX_DAYS = 365

        // Always add at least the start day
        do {
            items.push({
                id: `${e.id}-${daysCount}`, // Unique ID for key
                title: e.title,
                date: new Date(current), // Clone date
                source: e.source,
                link: e.link,
                status: "pending",
                originalStart: start,
                originalEnd: end,
                isMultiDay: isMultiDayEvent,
                allDay: e.allDay,
                description: e.description,
                colorId: e.colorId,
                attendees: e.attendees
            })

            // Move to next day
            current.setDate(current.getDate() + 1)
            daysCount++

        } while (current < endDate && daysCount < MAX_DAYS)

        return items
    })

    const unifiedTasks: UnifiedItem[] = tasks
        .filter((t) => t.dueDate) // Only tasks with due date can be on calendar
        .map((t) => {
            const date = new Date(t.dueDate!)
            // Custom TickTick Logic:
            // If the time is exactly 00:00:00, assume it is a "date only" task meant to be done "during the day".
            // The user requested to default these to 9:00 AM.
            // Note: This might incorrectly shift a legitimate midnight task, but that's rare for personal tasks.
            const isMidnight = date.getHours() === 0 && date.getMinutes() === 0

            if (isMidnight) {
                date.setHours(9, 0, 0, 0)
            }

            return {
                id: t.id,
                title: t.title,
                date: date,
                source: "ticktick",
                projectId: t.projectId,
                status: t.status === 2 ? "done" : "pending",
                priority: t.priority,
                // TickTick tasks are never "allDay" in the Google sense (hidden time). 
                // We either have a real time, or we force 9:00.
                allDay: false,
                description: t.content,
                checklist: t.items
            }
        })


    return [...unifiedEvents, ...unifiedTasks].sort((a, b) => a.date.getTime() - b.date.getTime())
}

export function isEventPast(item: UnifiedItem): boolean {
    const now = new Date()

    // For TickTick, we assume a default duration of 1 hour if no end time logic exists
    if (item.source === 'ticktick') {
        const start = new Date(item.date)
        const end = new Date(start.getTime() + 60 * 60 * 1000) // +1 hour
        return end < now
    }

    // For Google/Outlook
    // If originalEnd is present, use it. Otherwise use date (which might be start time).
    // If it is an all-day event, usually we check if the day is before today (handled by date check usually),
    // but for specific time-based opacity, we can stick to end time check.
    if (item.originalEnd) {
        return new Date(item.originalEnd) < now
    }

    // If no end time, assume start time (instant event) or fall back to date
    return new Date(item.date) < now
}
