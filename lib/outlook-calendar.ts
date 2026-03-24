// @ts-ignore
import IcalExpander from "ical-expander"
import { CalendarEvent } from "./google-calendar"

export async function getOutlookCalendarEvents(icsUrl: string, from: Date, to: Date): Promise<CalendarEvent[]> {
    if (!icsUrl) return []

    try {
        const response = await fetch(icsUrl)
        if (!response.ok) {
            console.error(`Failed to fetch ICS: ${response.statusText}`)
            return []
        }
        const icsData = await response.text()

        const icalExpander = new IcalExpander({ ics: icsData, maxIterations: 100 })
        const events = icalExpander.between(from, to)

        const mappedEvents: CalendarEvent[] = []

        // Map 'events' (non-recurring and expanded occurrences)
        const allItems = [...events.events, ...events.occurrences]

        for (const item of allItems) {
            // item can be an Event object or an Occurrence object
            // Occurrence has .item (the event) and .startDate/.endDate
            const isOccurrence = !!item.item
            const event = isOccurrence ? item.item : item

            // Dates
            const start = isOccurrence ? item.startDate.toJSDate() : item.startDate.toJSDate()
            const end = isOccurrence ? item.endDate.toJSDate() : item.endDate.toJSDate()

            // Summary/Title
            const summary = event.summary || "No Title"

            // Description
            const description = event.description || undefined

            // Location
            const location = event.location || undefined

            // UID
            // Ensure unique ID for each occurrence to prevent grouping in CalendarView
            // Use underscore so getBaseId (splitting by dash) treats it as a distinct base ID
            const uidBase = event.uid || "outlook"
            const uid = `${uidBase}_${start.getTime()}`

            // Determine All Day
            // ical.js component properties logic is slightly complex, but often can check simple heuristic or internal component type
            // Actually ical-expander handles timezones well.
            // If start equals end (or close) and hours are 0, it might be all day?
            // Safer: Check if the date object provided has isDate (true) vs isDateTime
            // ical.js Time object has .isDate
            const isAllDay = item.startDate.isDate

            mappedEvents.push({
                id: uid,
                title: summary,
                start: start,
                end: end,
                allDay: isAllDay,
                description,
                source: "outlook",
                location
            } as CalendarEvent)
        }

        return mappedEvents
    } catch (error) {
        console.error("Error fetching Outlook events:", error)
        return []
    }
}
