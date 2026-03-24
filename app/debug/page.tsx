
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getIntegrationToken } from "@/lib/integrations"
import { AppHeader } from "@/components/app-header"

export default async function DebugPage() {
    const session = await getServerSession(authOptions)

    // Authorization Check
    if (!session || session.user?.email !== "mario.racek@gmail.com") {
        return (
            <div className="p-8 text-center text-red-600">
                <h1 className="text-2xl font-bold">403 Forbidden</h1>
                <p>You are not authorized to view this page.</p>
            </div>
        )
    }

    const token = await getIntegrationToken(session.user.email, "ticktick")

    if (!token) {
        return <div className="p-8">No TickTick token found for user.</div>
    }

    // Fetch 1: Project Data (Active Tasks)
    const dataUrl = `https://api.ticktick.com/open/v1/project/inbox/data`
    const dataRes = await fetch(dataUrl, {
        headers: { Authorization: `Bearer ${token.access_token}` }
    })
    const dataJson = await dataRes.json()

    // Fetch 1.5: All Projects
    const projectsUrl = `https://api.ticktick.com/open/v1/project`
    const projectsRes = await fetch(projectsUrl, {
        headers: { Authorization: `Bearer ${token.access_token}` }
    })
    const projectsJson = await projectsRes.json()

    // Fetch 2: Specific Task Debug
    const projectId = "inbox120758427"
    const taskId = "6916ef6d52561102bc09d5b3"
    const taskUrl = `https://api.ticktick.com/open/v1/project/${projectId}/task/${taskId}`

    // Also try the generic /task endpoint if it exists, but official docs say /project/{id}/task/{taskId}

    const taskRes = await fetch(taskUrl, {
        headers: { Authorization: `Bearer ${token.access_token}` }
    })

    let taskJson = null
    try {
        taskJson = await taskRes.json()
    } catch (e) {
        taskJson = { error: "Failed to parse JSON", status: taskRes.status }
    }

    let completedText = ""
    let completedJson = null
    try {
        completedText = await completedRes.text()
        completedJson = JSON.parse(completedText)
    } catch (e) {
        completedJson = { error: "Failed to parse JSON", raw: completedText }
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <AppHeader userEmail={session.user.email} />
            <div className="p-8 max-w-7xl mx-auto space-y-8">
                <h1 className="text-3xl font-bold text-slate-900">TickTick API Debug</h1>

                <div className="bg-white p-6 rounded-xl shadow border">
                    <h2 className="text-xl font-bold mb-4 text-purple-600">GET /project (All Projects)</h2>
                    <div className="text-sm bg-slate-900 text-slate-50 p-4 rounded overflow-auto max-h-96 font-mono">
                        <pre>{JSON.stringify(projectsJson, null, 2)}</pre>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow border">
                    <h2 className="text-xl font-bold mb-4 text-green-600">GET Specific Task ({taskId})</h2>
                    <p className="mb-2 text-sm text-slate-500">Status: {taskRes.status} {taskRes.statusText}</p>
                    <div className="text-sm bg-slate-900 text-slate-50 p-4 rounded overflow-auto max-h-96 font-mono">
                        <pre>{JSON.stringify(taskJson, null, 2)}</pre>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow border">
                    <h2 className="text-xl font-bold mb-4 text-green-600">GET Specific Task ({taskId})</h2>
                    <p className="mb-2 text-sm text-slate-500">Status: {taskRes.status} {taskRes.statusText}</p>
                    <div className="text-sm bg-slate-900 text-slate-50 p-4 rounded overflow-auto max-h-96 font-mono">
                        <pre>{JSON.stringify(taskJson, null, 2)}</pre>
                    </div>
                </div>
            </div>
        </div>
    )
}
