# Task 25: Remove Outlook ICS URL

## Goal
Allow the user to remove or clear the stored Outlook ICS URL in the settings. When cleared, Outlook events should no longer appear on the calendar.

## Implementation Steps
- [x] Update `components/settings-form.tsx` to handle empty input for Outlook URL.
- [x] Update `lib/actions.ts` to save an empty string or null to the database when the URL is cleared.
- [x] Ensure `app/dashboard/page.tsx` handles the absence of a token correctly (it likely already does, but verify).
- [x] Verify that clearing the URL removes events from the dashboard.
