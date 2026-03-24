# Task 29: Dim Past Events by Time

**Status**: ✅ Done

## Description
Implement functionality to visually dim (reduce opacity) events that have passed, even within the current day.

- **Google/Outlook**: Check `end` time against current time.
- **TickTick**: Check `start + 1h` against current time (assuming default 1h duration).

## Todo
- [x] Create helper `isEventPast(event)` in `unified-data.ts`.
- [x] Update `MonthView` (`calendar-view.tsx`) to use new helper.
- [x] Update `WeekView` (`calendar-week-view.tsx`) to use new helper.
- [x] Verify logic with manual tests.
