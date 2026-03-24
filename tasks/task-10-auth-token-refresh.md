# Task 10: Auth Token Refresh Rotation

## Goal
Implement automatic access token refreshing for Google Authentication (NextAuth.js) to prevent "Invalid Credentials" errors after 1 hour.

## Problem
Currently, the `accessToken` obtained during login expires after 1 hour. NextAuth session persists, but the token within it becomes stale. API calls to Google Calendar fail.

## Solution
Implement the standard "Refresh Token Rotation" pattern in NextAuth `jwt` callback.

## Requirements
- [ ] Update `lib/auth.ts`:
  - Check if `token` is expired in `jwt` callback.
  - If expired, use `refreshToken` to request a new `accessToken` from Google.
  - Update the session with the new token and new expiry time.
  - Handle errors (e.g., if refresh token is revoked) by signing the user out.
- [ ] Verify that Google Calendar API calls work continously without re-login.
