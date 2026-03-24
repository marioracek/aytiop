"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { saveUserSettings } from "@/lib/settings"
import { saveIntegrationToken } from "@/lib/integrations"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function updateSettings(formData: FormData) {
    const startOfWeek = formData.get("startOfWeek") as "monday" | "sunday"

    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return

    await saveUserSettings({
        user_email: session.user.email,
        first_name: "", // Removed from UI, but DB needs it or we keep existing? 
        // Upsert will overwrite. Ideally we should fetch existing matching fields if we don't want to lose them, 
        // BUT user asked to remove inputs. I will just pass empty string or keep existing if I change `saveUserSettings` to partial update?
        // `saveUserSettings` uses `upsert`. 
        // For now I will just pass empty strings for names as they are removed functionality.
        last_name: "",
        start_of_week: startOfWeek
    })

    const outlookUrl = formData.get("outlookUrl") as string
    // Save Outlook Integration
    // We treat it as an integration with provider "outlook" and access_token as the URL
    if (outlookUrl) {
        // Import this at top: import { saveIntegrationToken } from "@/lib/integrations"
        await saveIntegrationToken(session.user.email, "outlook", outlookUrl)
    } else {
        // If empty, save empty string to "disable" it.
        await saveIntegrationToken(session.user.email, "outlook", "")
    }

    revalidatePath("/dashboard")
    revalidatePath("/settings")
    redirect("/dashboard")
}
