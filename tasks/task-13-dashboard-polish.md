# Task 13: Dashboard UI Refinement

**Goal**: Improve the dashboard layout to maximize usability and screen real estate for the calendar.

## Requirements
- [x] **Sidebar Layout**: Move statistics and action buttons (TickTick connect) to a left-hand sidebar.
- [x] **Maximize Height**: Ensure the calendar view expands to fill the available vertical space (`100vh`), reducing the need for internal scrolling within the page.
- [x] **Responsive Grid**: Use a flexible grid layout ensuring the sidebar is hidden/collapsed or stacked on smaller screens (implemented as grid-cols-1 lg:grid-cols-[260px_1fr]).

## Implementation Details
- Modified `app/dashboard/page.tsx` to implement the `grid-cols-[260px_1fr]` layout.
- Updated `components/calendar-view.tsx` and `components/calendar-week-view.tsx` to use `h-full` and `min-h` instead of specific fixed pixel heights, allowing them to stretch.
- Re-styled the stats cards to fit the narrower sidebar width.

## Status
✅ **Done**
