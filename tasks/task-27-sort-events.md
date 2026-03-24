# Task 27: Sort Events by Time

## Goal
Ensure that events in both Monthly and Weekly views are sorted chronologically by their start time.
- Multi-day events should usually remain at the top (standard calendar behavior).
- Single-day events sharing the same cell/day should be ordered by time (e.g. 09:00 before 10:00).

## Implementation Steps
- [x] Analyze `components/calendar-view.tsx` (MonthView).
    - Update the `eventsToSort.sort` comparator to include start time as a secondary/tertiary sort key.
- [x] Analyze `components/calendar-week-view.tsx` (WeekView).
    - Ensure weekly view slotting also respects start time.
- [x] Verify that `mergeData` provides events with correct date/time objects.
