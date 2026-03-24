# Task 5: Monthly Calendar Dashboard

**Goal**: Combine data from Google Calendar and TickTick into a visual crypto Dashboard.

## Steps
1.  [ ] **Calendar Component**
    -   Build or use a library (e.g., `react-big-calendar` or custom Grid) for the monthly view.
2.  [ ] **Data Merging**
    -   Create a unified data fetcher that runs `getCalendarEvents` and `getTickTickTasks` in parallel.
    -   Merge results into a single list of items with `date` property.
3.  [ ] **Rendering**
    -   Render items in the correct day cells.
    -   Style differently based on source (e.g., Green for TickTick, Blue for GCal).
4.  [ ] **Basic Interaction**
    -   Clicking an item opens a modal with details.

## Verification
-   Dashboard shows a calendar grid.
-   Both TickTick tasks and GCal events appear in the correct days.
