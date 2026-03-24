import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getUserSettings } from "@/lib/settings"
import { SettingsForm } from "@/components/settings-form"
import { AppHeader } from "@/components/app-header"
import { getIntegrationToken } from "@/lib/integrations"

export default async function SettingsPage() {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.email) {
        redirect("/")
    }

    const settings = await getUserSettings(session.user.email)
    const outlookToken = await getIntegrationToken(session.user.email, "outlook")

    return (
        <div className="min-h-screen bg-slate-50">
            <AppHeader userEmail={session.user.email} showSettingsIcon={false} />

            <main className="max-w-xl mx-auto mt-12 p-6 bg-white rounded-xl shadow-sm border">
                <h1 className="text-2xl font-bold mb-6 text-slate-800">Preferences</h1>
                <SettingsForm
                    initialSettings={settings}
                    email={session.user.email}
                    initialOutlookUrl={outlookToken?.access_token}
                />
            </main>
        </div>
    )
}
