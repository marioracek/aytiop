# Task 28: Unify Event Design

## Goal
Implement a unified, modern design for all calendar events, regardless of their source (Google, Outlook, TickTick) or type (timed vs. all-day).

## Requirements
1.  **Unified Look**: All events should share a consistent visual style.
    -   Likely a "modern block/card" style with rounded corners.
    -   Consistent padding, font sizes, and layout.
2.  **Source Distinction**: While the *layout* is unified, the *source* should still be distinguishable, likely via color.
    -   **Google**: Continue using the specific event color provided by the API.
    -   **Outlook**: Use a consistent theme color (e.g., Cyan/Teal).
    -   **TickTick**: Use a consistent theme color (e.g., Blue/Primary).
3.  **Modern Aesthetics**:
    -   Use light backgrounds with darker text for readability.
    -   Consider a colored left border or a solid background with appropriate contrast.
    -   Hover effects for interactivity.
4.  **Views**: Apply this redesign to both:
    -   `MonthView` (`components/calendar-view.tsx`)
    -   `WeekView` (`components/calendar-week-view.tsx`)

## Current State
-   Google Timed events use a "dot" style.
-   Outlook events use a cyan block style.
-   TickTick events use a faded blue block style.
-   Inconsistent paddings and borders.

## Implementation Steps
1.  [ ] Define a reusable style or component for an Event (or unified rendering logic).
2.  [ ] Update `MonthView` to use this new style.
3.  [ ] Update `WeekView` to use this new style.
4.  [ ] Ensure text contrast and readability for all colors.
5.  [ ] Verify "Done" status styling (transparency/strikethrough) works with the new design.
