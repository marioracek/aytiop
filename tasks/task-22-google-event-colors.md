# Task 22: Google Event Colors

## Goal
Display Google Calendar events using their specific colors as defined in Google Calendar.

## Requirements
1.  **Data Fetching**:
    *   Google Calendar API event resource includes `colorId`.
    *   We typically need to fetch the "colors" resource from Google API to map IDs to hex codes, OR use a standard hardcoded mapping if IDs are stable (they usually are: 1-11).
    *   We also need to consider the "Calendar Color" if the event itself doesn't have a specific `colorId`.
2.  **Unified Model**:
    *   Add `color` (string, hex) to `UnifiedItem`.
    *   Map `colorId` or `calendarId` (colors) during data fetching.
3.  **UI**:
    *   Apply this color as background/border in `EventCard` and `EventDetailModal`.

## Proposed Solution
*   Update `lib/google-calendar.ts` to map colors.
*   Update `UnifiedItem`.
*   Pass color to frontend.
*   Use inline styles or dynamic classes (Tailwind allows arbitrary values `bg-[#hex]`).
