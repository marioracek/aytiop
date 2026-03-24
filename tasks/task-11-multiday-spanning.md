# Task 11: Continuous Multi-Day Event Visuals

## Goal
Display multi-day events as continuous horizontal bars spanning across the relevant days in the calendar grid, instead of repeating individual items in each day cell.

## Requirements
- [ ] **Data Update** (`lib/unified-data.ts`):
  - Add `originalStart` and `originalEnd` generic fields to `UnifiedItem` to detect effective range.
  - Can calculate `isStartOfEvent` and `isEndOfEvent` and `isMultiDay`.
- [ ] **Visual Layout** (`components/calendar-view.tsx`):
  - **Slotting Algorithm**:
    - Process the calendar in "Week Rows" (chunks of 7 days).
    - For each week, identifying all items.
    - Assign vertical "slots" (0, 1, 2...) to each event group (grouped by `originalId`).
    - Ensure that if an event takes Slot 1 on Tuesday, it also takes Slot 1 on Wednesday, and if Monday has nothing in Slot 1, it renders a Spacer.
  - **Styling**:
    - Events with `isMultiDay`:
      - Background color fills the slot.
      - `rounded-l-md` if it's the start of the week OR start of the event.
      - `rounded-r-md` if it's the end of the week OR end of the event.
      - `mx-[-1px]` or similar to visually connect.

## Proposed Changes

### [Library]
#### [MODIFY] [unified-data.ts](file:///Users/marioracek/aytiop/lib/unified-data.ts)
- Add `originalStart: Date` and `originalEnd: Date` to `UnifiedItem`.
- Populate these in `mergeData`.

### [Frontend]
#### [MODIFY] [components/calendar-view.tsx](file:///Users/marioracek/aytiop/components/calendar-view.tsx)
- Implement `useMemo` to group items by Week.
- Implement `assignSlots(weekItems)`:
   - Sort items (Longer events first -> consistency).
   - `slots = []`.
   - For each event: find first `rowIndex` where `slots[rowIndex]` is empty for all event days in this week.
   - Assign `rowIndex`.
- Render Day Cells using `slots` array (Array of items/nulls).
- Apply styling based on `item.date` vs `item.originalStart` and `item.originalEnd`.

### [Frontend]
#### [MODIFY] [components/calendar-week-view.tsx](file:///Users/marioracek/aytiop/components/calendar-week-view.tsx)
- Apply similar logic for consistency.
