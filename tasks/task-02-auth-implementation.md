# Task 2: Authentication Flow Implementation

**Goal**: Implement basic user authentication via NextAuth/Supabase Auth to support Social Login (Google).

## Steps
1.  [ ] **Install NextAuth** (or Supabase Auth Helpers)
    -   Decision: Use **NextAuth.js** (v5 beta or v4) for easier multiple provider handling, OR direct **Supabase Auth** if simpler. *Recommendation: NextAuth.js*.
2.  [ ] **Configure Google Provider**
    -   Setup `app/api/auth/[...nextauth]/route.ts`.
    -   Configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
3.  [ ] **Create Login Page**
    -   Simple page with "Sign in with Google" button.
    -   Protect `/dashboard` route (Middleware).
4.  [ ] **Session Management**
    -   Ensure we can get the logged-in user's session in server components.

## Verification
-   User can click "Login", authenticate with Google, and be redirected to dashboard.
-   Protected routes kick out unauthenticated users.
