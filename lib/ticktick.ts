
import { TICKTICK_CONFIG } from "@/lib/config"

export interface TickTickTask {
    id: string
    title: string
    content?: string
    dueDate?: string
    priority: number
    status: number // 0: Normal, 2: Completed
    projectId: string
    items?: { title: string, status: number, id: string }[] // Checklist items
}

export async function exchangeTickTickCode(code: string) {
    const params = new URLSearchParams({
        client_id: TICKTICK_CONFIG.clientId,
        client_secret: TICKTICK_CONFIG.clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: TICKTICK_CONFIG.redirectUri,
        scope: TICKTICK_CONFIG.scope,
    })

    const response = await fetch(TICKTICK_CONFIG.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
    })

    if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to exchange TickTick token: ${response.status} ${errorText}`)
    }

    return response.json()
}

export async function getTickTickTasks(accessToken: string): Promise<TickTickTask[]> {
    try {
        // User requested to try 'inbox' directly
        const targetProjectId = 'inbox'

        let tasks = await getTickTickTasksInProject(accessToken, targetProjectId)

        // Sorting: Newest first (descending).
        // Priority: Due Date (desc) -> Created Time (desc)
        tasks.sort((a: any, b: any) => {
            const dateA = a.dueDate ? new Date(a.dueDate).getTime() : (a.createdTime ? new Date(a.createdTime).getTime() : 0)
            const dateB = b.dueDate ? new Date(b.dueDate).getTime() : (b.createdTime ? new Date(b.createdTime).getTime() : 0)
            return dateB - dateA
        })

        return tasks.map((t: any) => ({
            id: t.id,
            title: t.title,
            projectId: t.projectId || targetProjectId,
            status: t.status, // 0: Normal, 2: Done
            dueDate: t.completedTime || t.dueDate, // For completed tasks, use completedTime if available as the 'date' to show, or keep dueDate? Usually we want to show it on the day it was done or due? Let's stick to dueDate for consistency with calendar placement, or maybe completedTime?
            // Actually, for "Done" tasks, usually we want to see them on the day they were Done.
            // But UnifiedItem uses 'date'.
            // TickTick 'completed' tasks have 'completedTime'.
            // Let's use completedTime for completed tasks if available.
            // Wait, existing unified-data uses 'dueDate'.
            // Let's map it here: if status is 2 and completedTime exists, maybe overwrite dueDate? 
            // Or better, handle it in unified-data.
            // For now, let's just pass raw objects mostly.

            // Correction: we are mapping explicitly below.
            // Let's ensure we pass completedTime so unified-data can use it if we want.
            completedTime: t.completedTime,
            priority: t.priority,
            content: t.content,
            items: t.items?.map((i: any) => ({
                id: i.id,
                title: i.title,
                status: i.status
            }))
        }))
    } catch (error) {
        console.error("TickTick Fetch Error:", error)
        return []
    }
}


export async function getTickTickProjects(accessToken: string) {
    const response = await fetch("https://api.ticktick.com/open/v1/project", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    })
    if (!response.ok) return []
    return response.json()
}

export async function getTickTickTasksInProject(accessToken: string, projectId: string): Promise<TickTickTask[]> {
    const response = await fetch(`https://api.ticktick.com/open/v1/project/${projectId}/data`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    })
    if (!response.ok) return []
    const data = await response.json()
    return data.tasks || []
}

export async function getTickTickCompletedTasksInProject(accessToken: string, projectId: string): Promise<TickTickTask[]> {
    console.log(`Fetching completed tasks for project: ${projectId}`)
    // TickTick Open API: /project/{id}/completed
    // Returns { content: [...] } (Page object) or just array? Docs say Page.
    const response = await fetch(`https://api.ticktick.com/open/v1/project/${projectId}/completed`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    })

    if (!response.ok) {
        console.error(`TickTick Completed API Error: ${response.status} ${response.statusText}`)
        const text = await response.text()
        console.error(`Response body: ${text}`)
        return []
    }

    const data = await response.json()
    console.log("TickTick Completed Data Type:", typeof data, "IsArray:", Array.isArray(data))
    if (data && typeof data === 'object') {
        console.log("Keys:", Object.keys(data))
    }

    // Depending on API version, it might be data or data.content
    // Assuming standard pagination structure: often data is array or data.content is array.
    // Let's try to handle both or assume standard.
    // Based on "Project Data" returning { tasks: [] }, Completed likely implies getting a list.
    // Usually it accepts ?current=0&pageSize=50.
    // Let's try to assume it handles array at root or 'content'.

    if (Array.isArray(data)) return data
    if (Array.isArray(data.content)) return data.content
    return []
}

export async function deleteTickTickTask(accessToken: string, projectId: string, taskId: string) {
    const response = await fetch(`https://api.ticktick.com/open/v1/project/${projectId}/task/${taskId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
    })

    if (!response.ok) {
        const text = await response.text()
        throw new Error(`Failed to delete TickTick task: ${response.status} ${text}`)
    }

    if (response.status === 204) {
        return {}
    }

    const text = await response.text()
    return text ? JSON.parse(text) : {}
}

export async function completeTickTickTask(accessToken: string, projectId: string, taskId: string) {
    const response = await fetch(`https://api.ticktick.com/open/v1/project/${projectId}/task/${taskId}/complete`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
    })

    if (!response.ok) {
        const text = await response.text()
        throw new Error(`Failed to complete TickTick task: ${response.status} ${text}`)
    }

    if (response.status === 204) {
        return {}
    }

    const text = await response.text()
    return text ? JSON.parse(text) : {}
}
