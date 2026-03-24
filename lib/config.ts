
export const TICKTICK_CONFIG = {
    clientId: process.env.TICKTICK_CLIENT_ID!,
    clientSecret: process.env.TICKTICK_CLIENT_SECRET!,
    authUrl: "https://ticktick.com/oauth/authorize",
    tokenUrl: "https://ticktick.com/oauth/token",
    scope: "tasks:write tasks:read",
    redirectUri: `${process.env.NEXTAUTH_URL}/api/auth/callback/ticktick`,
}
