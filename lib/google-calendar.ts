
import { google } from "googleapis"
// import { globalAuth } from "@/lib/auth" 
// Actually, we use server-side session to get token.

export interface CalendarEvent {
    id: string
    title: string
    start: Date
    end: Date
    allDay: boolean
    description?: string
    source: "google" | "ticktick" | "outlook"
    link?: string
    colorId?: string
    attendees?: { email: string, displayName?: string, responseStatus?: string }[]
}

export async function getGoogleCalendarEvents(accessToken: string, timeMin: string, timeMax: string): Promise<CalendarEvent[]> {
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })

    const calendar = google.calendar({ version: "v3", auth })

    try {
        const response = await calendar.events.list({
            calendarId: "primary",
            timeMin,
            timeMax,
            singleEvents: true,
            orderBy: "startTime",
        })

        const items = response.data.items || []

        return items.map((item) => ({
            id: item.id || "unknown",
            title: item.summary || "No Title",
            start: new Date(item.start?.dateTime || item.start?.date || ""),
            end: new Date(item.end?.dateTime || item.end?.date || ""),
            allDay: !item.start?.dateTime,
            description: item.description || undefined,
            source: "google",
            link: item.htmlLink || undefined,
            colorId: item.colorId || undefined,
            attendees: item.attendees?.map(a => ({
                email: a.email || "",
                displayName: a.displayName || undefined,
                responseStatus: a.responseStatus || undefined
            }))
        }))
    } catch (error) {
        console.error("Error fetching Google Calendar events:", error)
        return []
    }
}

export async function deleteGoogleEvent(accessToken: string, calendarId: string, eventId: string) {
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })

    const calendar = google.calendar({ version: "v3", auth })

    try {
        await calendar.events.delete({
            calendarId,
            eventId,
        })
        return true
    } catch (error) {
        console.error("Error deleting Google Calendar event:", error)
        throw error
    }
}
