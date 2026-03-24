# Task 3: Google Calendar API Integration

**Goal**: Connect to Google Calendar API and fetch events for the current month.

## Steps
1.  [ ] **API Client Setup**
    -   Install `googleapis` library.
    -   Create `lib/google-calendar.ts`.
    -   Implement OAuth2 client instantiation using the user's access token (from session).
    -   *Note*: Need to properly handle token refresh.
2.  [ ] **Fetch Events Function**
    -   Create server action `getCalendarEvents(start: Date, end: Date)`.
    -   Map Google API response to our internal `Event` interface.
3.  [ ] **Display Raw Data**
    -   Create a temporary debug page to list events in JSON or simple list format to verify connection.

## Verification
-   Call `getCalendarEvents` and seeing real data from your calendar on the debug page.
