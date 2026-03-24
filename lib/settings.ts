
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

export interface UserSettings {
    user_email: string
    first_name: string
    last_name: string
    start_of_week: "monday" | "sunday"
}

export async function getUserSettings(email: string): Promise<UserSettings | null> {
    const { data, error } = await supabase
        .from("user_settings")
        .select("*")
        .eq("user_email", email)
        .single()

    if (error) {
        // If error code is PGRST116 (JSON object requested, multiple (or no) rows returned), it means no settings found.
        // Or generic error.
        return null
    }

    return data as UserSettings
}

export async function saveUserSettings(settings: UserSettings) {
    const { data, error } = await supabase
        .from("user_settings")
        .upsert(settings)
        .select()
        .single()

    if (error) throw error
    return data
}
