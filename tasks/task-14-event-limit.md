# Task 14: Limit Events per Day & Popup

**Goal**: Prevent day cells from becoming overcrowded by limiting the number of visible events and providing a "VMORE" mechanism.

## Requirements
- [x] **Limit Items**: Display a maximum of 4 items per day cell (including the "More" button if needed).
- [x] **Overflow Logic**:
  - If total items (events + spacers) > 4:
    - Show items 1-3.
    - Show "X more" button as the 4th item.
  - Multi-day events in the overflow area should be hidden from the grid view but visible in the popup.
- [x] **Popup Details**:
  - Clicking the "More" button should open a modal (Dialog).
  - The modal must show the full date and list *all* events for that day.
  - Events in the popup should have consistent styling (colors, status).

## Implementation Details
- Installed `shadcn/ui` Dialog component.
- Modified `components/calendar-view.tsx`:
  - Implemented slicing logic in the day render loop.
  - Added `Dialog` component integration.
  - Created `DayPopup` sub-component to render the detailed list.

## Status
✅ **Done** (Implementation verified in code, final UI verification pending user review).
