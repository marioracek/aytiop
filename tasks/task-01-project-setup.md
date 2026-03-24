# Task 1: Project Setup & Foundation

**Goal**: Initialize the Next.js project with TailwindCSS, Shadcn/UI, and Supabase connection.

## Steps
1.  [ ] **Initialize Next.js App**
    -   Command: `npx create-next-app@latest . --typescript --tailwind --eslint`
    -   Verify it runs locally.
2.  [ ] **Setup Shadcn/UI**
    -   Initialize: `npx shadcn-ui@latest init`
    -   Add basic components: `button`, `card`, `calendar` (if available), `dialog`.
3.  [ ] **Setup Supabase Client**
    -   Install: `npm install @supabase/supabase-js`
    -   Create `lib/supabase.ts` for client initialization.
    -   Add environment variables to `.env.local` (User needs to provide these).
4.  [ ] **Create Layout Structure**
    -   Create a basic Dashboard shell (Sidebar + Main Content area).

## Verification
-   Run `npm run dev` and ensure page loads with Tailwind styles.
-   Check console for any Supabase connection errors (if env vars provided).
