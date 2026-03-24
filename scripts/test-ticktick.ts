
import { createClient } from "@supabase/supabase-js"
import dotenv from "dotenv"
import path from "path"

// Load env vars from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function main() {
    console.log("Starting TickTick Debug...")

    // 1. Get Integration Token
    // We'll just grab the first one we find for 'ticktick' to test
    const { data: integrations, error } = await supabase
        .from("integrations")
        .select("*")
        .eq("provider", "ticktick")
        .limit(1)

    if (error || !integrations || integrations.length === 0) {
        console.error("No TickTick integration found in DB.", error)
        return
    }

    const token = integrations[0]
    console.log(`Found token for user: ${token.user_email}`)
    console.log(`Access Token (partial): ${token.access_token.substring(0, 10)}...`)

    // 2. Try Fetching Inbox Completed
    const projectId = "inbox"
    const url = `https://api.ticktick.com/open/v1/project/${projectId}/completed`

    console.log(`\nFetching: ${url}`)
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token.access_token}`,
        },
    })

    console.log(`Status: ${response.status} ${response.statusText}`)
    const text = await response.text()
    console.log("Raw Body:", text)

    try {
        const json = JSON.parse(text)
        console.log("JSON Parsed:", JSON.stringify(json, null, 2))
    } catch {
        console.log("Could not parse JSON.")
    }
}

main()
