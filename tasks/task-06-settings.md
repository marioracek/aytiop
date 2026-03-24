# Task 6: User Settings & Preferences

## Goal
Implement a User Settings page where users can view their profile and configure application preferences, specifically the "Start of Week" setting.

## Requirements
- [ ] Create a new table `user_settings` in Supabase (linked to `auth.users` effectively via email or ID).
  - Columns: `user_email`, `first_name`, `last_name`, `start_of_week` (enum: 'monday', 'sunday', default 'monday').
- [ ] Create a `/settings` page.
- [ ] Display User Profile:
  - Email (Read-only, from session).
  - First Name (Editable).
  - Last Name (Editable).
- [ ] Display Preferences:
  - Start of Week (Dropdown/Radio: Monday / Sunday).
- [ ] Save functionality to update Supabase.
- [ ] Update `CalendarView` to respect the `start_of_week` setting.
