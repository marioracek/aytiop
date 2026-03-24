"use client"

import * as React from "react"
import { UnifiedItem } from "@/lib/unified-data"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { ExternalLink, Calendar, CheckSquare, Clock, AlignLeft, Users, Trash2, Loader2, CheckCircle } from "lucide-react"
import { deleteGoogleEventAction, deleteTickTickTaskAction, completeTickTickTaskAction } from "@/app/actions"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

interface EventDetailModalProps {
    event: UnifiedItem | null
    isOpen: boolean
    onClose: () => void
}

export function EventDetailModal({ event, isOpen, onClose }: EventDetailModalProps) {
    const router = useRouter()
    const [isDeleting, setIsDeleting] = React.useState(false)
    const [isCompleting, setIsCompleting] = React.useState(false)

    if (!event) return null

    const isGoogle = event.source === 'google'

    const handleComplete = async () => {
        setIsCompleting(true)
        try {
            if (event.source === 'ticktick') {
                if (!event.projectId) {
                    throw new Error("Missing Project ID for TickTick task")
                }

                const result = await completeTickTickTaskAction(event.projectId, event.id)

                if (result.success) {
                    onClose()
                    router.refresh()
                } else {
                    console.error("TickTick Complete failed:", result.error)
                    alert(`Failed to complete task: ${result.error}`)
                }
            }
        } catch (error: any) {
            console.error("Handle complete error:", error)
            alert(`Failed to complete: ${error.message || "Unknown error"}`)
        } finally {
            setIsCompleting(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
            return
        }

        setIsDeleting(true)
        try {
            if (isGoogle) {
                const realId = event.id.replace(/-\d+$/, "") // Remove trailing -0, -1, etc.
                const result = await deleteGoogleEventAction("primary", realId)

                if (result.success) {
                    onClose()
                    router.refresh()
                } else {
                    alert(`Failed to delete event: ${result.error}`)
                }
            } else if (event.source === 'ticktick') {
                if (!event.projectId) {
                    throw new Error("Missing Project ID for TickTick task")
                }

                const result = await deleteTickTickTaskAction(event.projectId, event.id)

                if (result.success) {
                    onClose()
                    router.refresh()
                } else {
                    console.error("TickTick Delete failed:", result.error)
                    alert(`Failed to delete task: ${result.error}`)
                }
            }
        } catch (error: any) {
            console.error("Handle delete error:", error)
            alert(`Failed to delete: ${error.message || "Unknown error"}`)
        } finally {
            setIsDeleting(false)
        }
    }

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    }

    const formatDate = (date: Date) => {
        return date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
    }

    // Determine time display
    let timeDisplay = ""
    if (event.allDay) {
        timeDisplay = "All Day"
    } else {
        const start = event.originalStart || event.date
        // For end time, we need it passed down. 
        // Currently UnifiedItem has originalEnd.
        const end = event.originalEnd

        timeDisplay = formatTime(new Date(start))
        if (end) {
            // Check if end is on same day
            timeDisplay += ` - ${formatTime(new Date(end))}`
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden gap-0 rounded-2xl shadow-xl border-0">
                {/* Header Section with Color Strip - Optional, or just clean padding */}
                <div className="p-6 pb-2">
                    <div className="flex items-center justify-between mb-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest shadow-sm border ${isGoogle ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                (event.source === 'outlook' ? 'bg-cyan-50 text-cyan-700 border-cyan-100' : 'bg-red-50 text-red-700 border-red-100')
                            }`}>
                            {isGoogle ? 'GOOGLE CALENDAR' : (event.source === 'outlook' ? 'OUTLOOK' : 'TICKTICK')}
                        </span>

                        {event.status === 'done' && (
                            <span className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium border border-green-100">
                                <CheckCircle className="w-3.5 h-3.5" />
                                Completed
                            </span>
                        )}
                    </div>

                    <DialogTitle className="text-2xl font-bold text-slate-900 leading-tight">
                        {event.title}
                    </DialogTitle>
                </div>

                <div className="px-6 py-4 flex flex-col gap-5">
                    {/* Time & Date Block */}
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0 text-slate-500">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-semibold text-slate-800">
                                {formatDate(new Date(event.originalStart || event.date))}
                            </span>
                            <span className="text-slate-500 text-sm font-medium mt-0.5">
                                {timeDisplay}
                            </span>
                        </div>
                    </div>

                    {/* Description - styled box */}
                    {event.description && (
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0 text-slate-500">
                                <AlignLeft className="w-5 h-5" />
                            </div>
                            <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap max-h-[200px] overflow-y-auto">
                                {event.description}
                            </div>
                        </div>
                    )}

                    {/* Attendees */}
                    {event.attendees && event.attendees.length > 0 && (
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0 text-slate-500">
                                <Users className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col gap-2 w-full pt-2">
                                {event.attendees.map((attendee, i) => (
                                    <div key={i} className="text-sm flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-[10px] font-bold">
                                                {(attendee.displayName || attendee.email).charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-slate-700 font-medium">{attendee.displayName || attendee.email}</span>
                                        </div>
                                        {attendee.responseStatus && (
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize font-medium ${attendee.responseStatus === 'accepted' ? 'bg-green-100 text-green-700' :
                                                    attendee.responseStatus === 'declined' ? 'bg-red-100 text-red-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {attendee.responseStatus}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Checklist */}
                    {event.checklist && event.checklist.length > 0 && (
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0 text-slate-500">
                                <CheckSquare className="w-5 h-5" />
                            </div>
                            <div className="flex-1 pt-2">
                                <ul className="flex flex-col gap-2">
                                    {event.checklist.map((item, i) => (
                                        <li key={i} className="text-sm flex items-start gap-3">
                                            <div className={`mt-1 w-4 h-4 rounded border flex items-center justify-center ${item.status === 2 ? 'bg-blue-500 border-blue-500' : 'border-slate-300'}`}>
                                                {item.status === 2 && <CheckCircle className="w-3 h-3 text-white" />}
                                            </div>
                                            <span className={`text-slate-700 ${item.status === 2 ? 'line-through opacity-60' : ''}`}>
                                                {item.title}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Link */}
                    {event.link && (
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0 text-slate-500">
                                <ExternalLink className="w-5 h-5" />
                            </div>
                            <div className="flex-1 pt-2">
                                <a href={event.link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 font-medium hover:underline hover:text-blue-700 break-all flex items-center gap-1">
                                    Open Link <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="p-6 bg-slate-50 border-t border-slate-100 flex-row justify-between items-center mt-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDelete}
                        disabled={isDeleting || event.source === 'outlook'}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 px-3"
                    >
                        {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                        Delete
                    </Button>

                    <div className="flex gap-3">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClose}
                            disabled={isDeleting || isCompleting}
                            className="text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                        >
                            Close
                        </Button>

                        {!isGoogle && event.status !== 'done' && (
                            <Button
                                variant="default"
                                size="sm"
                                onClick={handleComplete}
                                disabled={isCompleting || isDeleting}
                                className="bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-200 border-0"
                            >
                                {isCompleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                                Complete
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    )
}
