
import { supabase } from "@/lib/supabase"

export async function saveIntegrationToken(
    userEmail: string,
    provider: string,
    accessToken: string,
    refreshToken?: string,
    expiresInSeconds?: number
) {
    const expiresAt = expiresInSeconds ? Date.now() + expiresInSeconds * 1000 : null

    const { error } = await supabase
        .from("integrations")
        .upsert(
            {
                user_email: userEmail,
                provider,
                access_token: accessToken,
                refresh_token: refreshToken,
                expires_at: expiresAt,
                updated_at: new Date().toISOString(),
            },
            { onConflict: "user_email, provider" }
        )

    if (error) {
        console.error("Error saving integration token:", error)
        throw new Error("Failed to save token")
    }
}

export async function getIntegrationToken(userEmail: string, provider: string) {
    const { data, error } = await supabase
        .from("integrations")
        .select("*")
        .eq("user_email", userEmail)
        .eq("provider", provider)
        .single()

    if (error) {
        // console.log("Token not found or error:", error.message)
        return null
    }

    return data
}
