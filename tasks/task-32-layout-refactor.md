# Task 32: Layout Refactor - Collapsible Sidebar

**Status**: ✅ Done

## Description
Refactor the main dashboard layout to use a collapsible sidebar instead of a top header + fixed sidebar. This aims to improve effective screen real estate and aesthetics. Also includes fixing a reported "overlap" issue in the calendar view.

## Requirements
-   **Sidebar**:
    -   Collapsible (Open: ~260px, Closed: ~64px).
    -   Contains: Logo, User Profile, Acts (TickTick), Stats.
    -   Persistent state (optional for now, nice to have).
-   **Layout**:
    -   Remove Top Bar.
    -   Max width for Calendar.
-   **Fixes**:
    -   Ensure Calendar Grid doesn't overlap on resize.

## Todo
-   [x] Create implementation plan.
-   [ ] Create `components/sidebar.tsx`.
-   [ ] Refactor `app/dashboard/page.tsx` to use `Sidebar`.
-   [ ] Add `min-w-0` and overflow handling to `CalendarView`.
-   [ ] Verify.
