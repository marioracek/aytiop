# Task 4: TickTick Integration

**Goal**: Connect to TickTick Open API and fetch active tasks.

## Steps
1.  [ ] **TickTick OAuth Flow**
    -   TickTick requires a separate OAuth flow (as it's not a standard NextAuth provider usually).
    -   Implement a custom route `/api/auth/ticktick` to handle the redirect to TickTick.
    -   Implement callback route to exchange code for token.
    -   Store TickTick tokens in `accounts` table in Supabase linked to the user.
2.  [ ] **API Client Setup**
    -   Create `lib/ticktick.ts`.
    -   Helper functions to make HTTP requests to `https://api.ticktick.com/open/v1/`.
3.  [ ] **Fetch Tasks Function**
    -   Create server action `getTickTickTasks()`.
    -   Map response to internal `Task` interface.

## Verification
-   User can link TickTick account via button.
-   Tokens are saved in DB.
-   Fetching tasks returns data from actual TickTick account.
