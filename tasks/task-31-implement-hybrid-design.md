e# Task 31: Implement Hybrid Calendar Design

**Status**: ✅ Done

## Description
Implement the "Hybrid Soft Card" design approved in Task 30. This combines a minimalist aesthetic with a card-based structure to improve clarity ("prehladnost").

## Requirements
- **Global**: Light, airy background (e.g., `bg-slate-50`).
- **Month View**:
    - Convert strict bordered grid to a gap-based grid.
    - Each day is a distinct card (`bg-white`, `rounded`, subtle shadow).
    - Remove hard cell borders.
- **Event Styling**:
    - Ensure events look like soft "pills" inside the cards.
    - Maintain the source color coding but potentially soften it (already using pastel-like colors).

## Todo
- [ ] Create implementation plan.
- [ ] Update `MonthView` structure in `calendar-view.tsx`.
- [ ] Tweak event rendering for the new layout.
- [ ] Verify Week View consistency (apply similar softness).
