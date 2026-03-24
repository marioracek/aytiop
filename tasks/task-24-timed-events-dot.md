# Task 24: Timed Events Styling (Dot Style)

## Goal
Change the visual representation of **timed** (non-all-day) Google Calendar events in `MonthView` and `WeekView`. Instead of a solid colored bar, they should be displayed as:
`[Colored Dot] [Time] [Title]`

## Requirements
1.  **Strict Scope**: Applies ONLY to:
    *   Google Calendar events.
    *   Single-day events (not multi-day).
    *   Timed events (not all-day).
2.  **Visuals**:
    *   **Container**: Transparent background, no border, standard text color (dark gray/slate).
    *   **Dot**: A small circular colored indicator (using the event's `colorId` mapping).
    *   **Layout**: Flex row: Dot -> Time -> Title.
3.  **Consistency**:
    *   Multi-day and All-day events remain as colored bars (Solid background, white text).
    *   Past styling (opacity) must still apply to these timed events.
4.  **Views**:
    *   Apply to `MonthView` grid.
    *   Apply to `WeekView` grid.
    *   (Optionally) Apply to `DayPopup`? Usually yes for consistency.

## Implementation Details
1.  **Refactor Colors**:
    *   Modify `lib/google-calendar-colors.ts` to export raw Hex codes map, so we can use the hex for the dot background without applying other classes (like text-white).
2.  **Helpers**:
    *   Create `getGoogleColorHex(id)` function.
3.  **Component Logic**:
    *   In `MonthView` and `WeekView` render loops:
        *   Check `isTimedGoogleEvent = item.source === 'google' && !item.allDay && !isMulti`.
        *   If `true`:
            *   Get Hex Color.
            *   Render:
                ```jsx
                <div className="flex items-center ... opacity-logic">
                    <div className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: hex }} />
                    <span className="time mr-1">...</span>
                    <span className="title">...</span>
                </div>
                ```
        *   If `false` (All-day / Multi / Task):
            *   Use existing logic (Solid bar).
