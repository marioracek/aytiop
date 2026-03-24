import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { getGoogleCalendarEvents } from "@/lib/google-calendar"
import { getIntegrationToken } from "@/lib/integrations"
import { getTickTickTasks, TickTickTask } from "@/lib/ticktick"
import { TICKTICK_CONFIG } from "@/lib/config"
import { mergeData } from "@/lib/unified-data"
import { CalendarView } from "@/components/calendar-view"
import { getUserSettings } from "@/lib/settings"
import { Settings } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage(props: { searchParams: Promise<{ date?: string; view?: string }> }) {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.email) {
        redirect("/")
    }

    const searchParams = await props.searchParams
    const settings = await getUserSettings(session.user.email)
    const startOfWeek = settings?.start_of_week || "monday"
    const currentView = (searchParams.view === 'week' ? 'week' : 'month') as 'month' | 'week'

    // Calculate distinct start and end dates for the current month
    // Parse date from query param or default to now
    // Parsing format "YYYY-MM" or "YYYY-MM-DD"
    const now = searchParams.date ? new Date(searchParams.date.length === 7 ? `${searchParams.date}-01` : searchParams.date) : new Date()

    // Validate date parsing
    const validDate = isNaN(now.getTime()) ? new Date() : now

    // Fetch range:
    // If Month view: Start of Month - End of Month
    // If Week view: Start of Week - End of Week (approx)
    // To be safe and simple, let's fetch a Broad Range (previous month start to next month end) 
    // or just assume the API fetches enough.
    // Google Calendar API fetches by range.
    // If we look at `validDate`, let's just fetch the whole month surrounding it to be safe for month view.
    // For week view, fetching the month is usually fine too, unless week spans months.

    // Implementation: Fetch Start of Month -> End of Month of validDate.
    // If week spans, this might miss partial week events.
    // Better: Fetch validDate - 7 days to validDate + 35 days?

    const startOfMonth = new Date(validDate.getFullYear(), validDate.getMonth(), 1)
    const endOfMonth = new Date(validDate.getFullYear(), validDate.getMonth() + 1, 0)

    // Expand range if week view to ensure we cover cross-month weeks
    const fetchStart = new Date(startOfMonth)
    fetchStart.setDate(fetchStart.getDate() - 7)
    const fetchEnd = new Date(endOfMonth)
    fetchEnd.setDate(fetchEnd.getDate() + 7)

    // 1. Fetch Google Events
    const events = session.accessToken
        ? await getGoogleCalendarEvents(session.accessToken, fetchStart.toISOString(), fetchEnd.toISOString())
        : []

    // 2. Fetch TickTick Tasks
    const tickTickToken = await getIntegrationToken(session.user?.email || "", "ticktick")
    let tickTasks: TickTickTask[] = []

    if (tickTickToken) {
        tickTasks = await getTickTickTasks(tickTickToken.access_token)
    }

    const tickTickAuthUrl = `${TICKTICK_CONFIG.authUrl}?client_id=${TICKTICK_CONFIG.clientId}&scope=${encodeURIComponent(TICKTICK_CONFIG.scope)}&redirect_uri=${encodeURIComponent(TICKTICK_CONFIG.redirectUri)}&response_type=code`

    // 3. Fetch Outlook Events
    const outlookToken = await getIntegrationToken(session.user?.email || "", "outlook")
    let outlookEvents: any[] = []

    if (outlookToken && outlookToken.access_token) {
        // Import this: import { getOutlookCalendarEvents } from "@/lib/outlook-calendar"
        // Also import { CalendarEvent } // if needed for type
        const { getOutlookCalendarEvents } = await import("@/lib/outlook-calendar")

        // We need a wider range for Outlook as well?
        // node-ical based implementation in outlook-calendar receives Dates.
        // We pass the same fetchStart/fetchEnd
        outlookEvents = await getOutlookCalendarEvents(outlookToken.access_token, fetchStart, fetchEnd)
    }

    // 4. Merge Data
    const unifiedItems = mergeData(events, tickTasks, outlookEvents)

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar replaces the old grid column */}
            <Sidebar
                userEmail={session.user?.email}
                tickTickConnected={!!tickTickToken}
                tickTickAuthUrl={tickTickAuthUrl}
                stats={{
                    google: events.length,
                    outlook: outlookEvents.length,
                    ticktick: tickTasks.length
                }}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* 
                   We removed AppHeader. 
                   The CalendarView needs to take up the full space.
                   "min-w-0" on the flex-1 container ensures flex items can shrink properly 
                   so the calendar doesn't force overflow on the body.
                */}
                <div className="flex-1 p-4 lg:p-6 overflow-hidden flex flex-col">
                    <div className="flex-1 h-full min-h-0 overflow-hidden">
                        <CalendarView
                            items={unifiedItems}
                            currentDate={validDate}
                            startOfWeek={startOfWeek}
                            initialView={currentView}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
