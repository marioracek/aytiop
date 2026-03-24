# Task 23: Dim Past Events

## Goal
Visually distinguish past events (events ending before today) by lowering their opacity, similar to Google Calendar.

## Requirements
1.  **Definition of "Past"**:
    *   Events that have already ended BEFORE the start of the current day (today 00:00).
    *   Events happening *today* should remain fully visible.
2.  **UI**:
    *   Apply reduced opacity (e.g., `opacity-50`) to the event card/bar.
    *   This applies to both `MonthView` and `WeekView`.
    *   Maintain readability.

## Implementation Details

### `components/calendar-view.tsx` (MonthView)
- Calculate `startOfToday` inside the component.
- In the rendering loop for events (both slotted multi-day and single-day), check if `event.end < startOfToday`.
- Apply `opacity-50` class if true.

### `components/calendar-week-view.tsx` (WeekView)
- Similar logic: calculate `startOfToday`.
- Check `event.end < startOfToday`.
- Apply `opacity-50`.

### TickTick Tasks
- For tasks, check if `dueDate < startOfToday`.
