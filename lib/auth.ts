
import NextAuth, { NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            authorization: {
                params: {
                    scope: "openid email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/tasks.readonly",
                    prompt: "consent",
                    access_type: "offline",
                    response_type: "code",
                },
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, account }) {
            // Initial sign in
            if (account) {
                return {
                    ...token,
                    accessToken: account.access_token,
                    // Google/NextAuth usually returns expires_at in seconds
                    expiresAt: account.expires_at,
                    refreshToken: account.refresh_token,
                }
            }

            // Return previous token if the access token has not expired yet
            // Give a 10 second buffer
            if (token.expiresAt && (Date.now() < (token.expiresAt as number) * 1000 - 10000)) {
                return token
            }

            // Access token has expired, try to update it
            return await refreshAccessToken(token)
        },
        async session({ session, token }) {
            // Pass access token to client if needed (be careful with security)
            // For now, we keep it in session to use in Server Actions
            session.accessToken = token.accessToken as string
            session.error = token.error as string // Pass error to client if refresh failed
            return session
        },
    },
}

async function refreshAccessToken(token: any) {
    try {
        const url =
            "https://oauth2.googleapis.com/token?" +
            new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                grant_type: "refresh_token",
                refresh_token: token.refreshToken,
            })

        const response = await fetch(url, {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            method: "POST",
        })

        const refreshedTokens = await response.json()

        if (!response.ok) {
            throw refreshedTokens
        }

        return {
            ...token,
            accessToken: refreshedTokens.access_token,
            expiresAt: Math.floor(Date.now() / 1000 + refreshedTokens.expires_in),
            // Fall back to old refresh token if new one is not returned
            refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
        }
    } catch (error) {
        console.error("Error refreshing Access Token", error)

        return {
            ...token,
            error: "RefreshAccessTokenError",
        }
    }
}
