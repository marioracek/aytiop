# Task 20: Refresh Button

## Goal
Add a manually triggered refresh button to the dashboard to reload events from both Google Calendar and TickTick.

## Requirements
1.  **UI**:
    *   Place a "Refresh" button in the dashboard header (near month/week navigation).
    *   Use an appropriate icon (e.g., `RefreshCw` from lucide-react).
    *   Show a spinning animation while refreshing.
2.  **Functionality**:
    *   On click, trigger a re-fetch of data.
    *   Since we are using Next.js App Router, `router.refresh()` is the standard way to re-render server components.
    *   Ensure that the backend data fetching logic fetches fresh data (we might need to check if caching is preventing this).

## Proposed Solution
*   Update `DashboardHeader` (or wherever the nav controls are) to include the button.
*   Use `useRouter` hook.
*   Wrap `router.refresh()` in a transition or state to show loading spinner.
