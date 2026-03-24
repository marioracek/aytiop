# Task 8: Toggle Completed Tasks Visibility

## Goal
Add a control on the Dashboard to show or hide completed TickTick tasks.

## Requirements
- [ ] Add a UI toggle switch (e.g., "Show Completed Tasks") to `app/dashboard/page.tsx`.
- [ ] Manage the state via URL search params (e.g., `?showCompleted=true`) to keep it persistent across refreshes/navigation (server-side filtering preferred) OR client-side state if list is small.
  - Recommendation: URL param `showCompleted=true|false`.
- [ ] Pass this flag to the data fetching/merging logic to include/exclude completed items.
