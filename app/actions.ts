"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { deleteGoogleEvent } from "@/lib/google-calendar"
import { deleteTickTickTask, completeTickTickTask } from "@/lib/ticktick"
import { revalidatePath } from "next/cache"
import { getIntegrationToken } from "@/lib/integrations"

export async function deleteGoogleEventAction(calendarId: string, eventId: string) {
    const session = await getServerSession(authOptions)

    if (!session || !session.accessToken) {
        throw new Error("Not authenticated")
    }

    try {
        console.log(`[deleteGoogleEventAction] Deleting event ${eventId} from calendar ${calendarId}`)
        await deleteGoogleEvent(session.accessToken, calendarId, eventId)
        console.log(`[deleteGoogleEventAction] Successfully deleted event ${eventId}`)
        revalidatePath("/dashboard")
        return { success: true }
    } catch (error: any) {
        console.error("Failed to delete event:", error)
        // Return more specific error info if available
        return { success: false, error: error.message || "Unknown error" }
    }
}

export async function deleteTickTickTaskAction(projectId: string, taskId: string) {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.email) {
        throw new Error("Not authenticated")
    }

    try {
        const tokenData = await getIntegrationToken(session.user.email, "ticktick")
        if (!tokenData || !tokenData.access_token) {
            throw new Error("TickTick not connected or token missing")
        }

        console.log(`[deleteTickTickTaskAction] Deleting task ${taskId} from project ${projectId}`)
        await deleteTickTickTask(tokenData.access_token, projectId, taskId)
        console.log(`[deleteTickTickTaskAction] Successfully deleted task ${taskId}`)
        revalidatePath("/dashboard")
        return { success: true }
    } catch (error: any) {
        console.error("Failed to delete TickTick task:", error)
        return { success: false, error: error.message || "Failed to delete task" }
    }
}

export async function completeTickTickTaskAction(projectId: string, taskId: string) {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.email) {
        throw new Error("Not authenticated")
    }

    try {
        const tokenData = await getIntegrationToken(session.user.email, "ticktick")
        if (!tokenData || !tokenData.access_token) {
            throw new Error("TickTick not connected or token missing")
        }

        console.log(`[completeTickTickTaskAction] Completing task ${taskId} from project ${projectId}`)
        await completeTickTickTask(tokenData.access_token, projectId, taskId)
        console.log(`[completeTickTickTaskAction] Successfully completed task ${taskId}`)
        revalidatePath("/dashboard")
        return { success: true }
    } catch (error: any) {
        console.error("Failed to complete TickTick task:", error)
        return { success: false, error: error.message || "Failed to complete task" }
    }
}
