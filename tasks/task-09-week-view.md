# Task 9: Week View Calendar

## Goal
Implement a Weekly View for the calendar to see more details per day.

## Requirements
- [ ] Create a new view mode toggle on Dashboard (Month / Week).
- [ ] Create `components/calendar-week-view.tsx` (or adapt `CalendarView`).
  - Columns: 7 days.
  - Rows: Time slots (if we want time grid) OR just list of tasks per day (like Month view but bigger).
  - *Clarification needed: Time grid vs List view. Assuming List view per day for MVP same as month but focused.*
- [ ] Update navigation logic to jump by +1/-1 Week instead of Month when in Week mode.
- [ ] Update URL params to support `view=week`.
