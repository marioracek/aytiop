# Task 26: Event Source Labels in Day Popup

## Goal
Update the "More Events" popup (DayPopup) to clearly indicate the source of each event textually:
- **Google Calendar** (instead of just "Event"?) - User said "google calendar", so likely full name or "Google".
- **TickTick** (instead of "Task").
- **Outlook** (Already done, keep consistency).

## Implementation Steps
- [x] Locate `DayPopup` component in `components/calendar-view.tsx`.
- [x] Update the label rendering logic to show:
    - `google` -> "Google Calendar"
    - `ticktick` -> "TickTick"
    - `outlook` -> "Outlook".
- [x] Ensure styling matches the inspiration (Outlook style).
