# Task 19: Complete TickTick Task

## Goal
Allow users to mark a TickTick task as "Completed" directly from the Event Detail Modal.

## Requirements
1.  **UI Changes**:
    *   Add a "Complete" button to `EventDetailModal`.
    *   Visible ONLY for TickTick tasks.
    *   Ideally placed next to the "Delete" button or as a primary action.
    *   Show loading state during action.
2.  **Backend Changes**:
    *   Implement `completeTickTickTask` in `lib/ticktick.ts`.
    *   Create `completeTickTickTaskAction` in `app/actions.ts`.
3.  **API Details**:
    *   TickTick Open API likely uses an Update Task endpoint (`POST /project/{projectId}/task/{taskId}`).
    *   Body should contain `{ status: 2 }` (assuming status 2 = verified as completed in previous steps).

## Verification
*   User has created a task "test complete".
*   Click "Complete".
*   Verify task disappears or changes visual status in Dashboard (re-fetch needed).
*   Verify in TickTick app that it is checked off.
