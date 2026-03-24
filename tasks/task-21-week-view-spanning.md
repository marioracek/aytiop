# Task 21: Week View Spanning Events

## Goal
Visually span events across multiple days in the Week View, similar to how it's done in the Month View.

## Requirements
1.  **Visuals**:
    *   Multi-day events should appear as a single continuous bar across the relevant columns in the week grid.
    *   Currently, they might be appearing as separate blocks or not spanning correctly.
2.  **Logic**:
    *   The `WeekView` component uses a grid (7 columns).
    *   We need to calculate `col-start` and `col-span` for events.
    *   Or, if using a time-grid (vertical axis is time), multi-day events usually go into a specific "All Day" section at the top.
    *   *Clarification*: The current Week View is a 7-column grid where each cell is a day? Or is it a timetable?
    *   Looking at `task-09-week-view.md` or the code, it seems we implemented a grid view. We need to check `components/week-view.tsx`.

## Proposed Solution
*   Inspect `WeekView` implementation.
*   If it's a simple grid of boxes (like month view but for 1 row), use similar logic to `MonthView` (filtering hidden "middle" days and spanning the first one).
*   If it's a time-grid, we need a dedicated "All Day" row at the top.
