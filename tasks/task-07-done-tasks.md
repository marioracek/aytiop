# Task 7: Display Completed TickTick Tasks

## Goal
Fetch and display completed tasks from TickTick in the calendar view, styled visually to indicate their status.

## Requirements
- [ ] Modify `lib/ticktick.ts` to fetch completed tasks.
  - TickTick API usually handles this via project data or a separate call for history. Need to verify Open API for completed tasks in a project.
- [ ] Update `lib/unified-data.ts` to map completed status correctly if not already done.
- [ ] Update `components/calendar-view.tsx` styling:
  - Completed tasks must have `line-through`.
  - Opacity set to `50%`.
