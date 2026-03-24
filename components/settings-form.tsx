"use client"

import { useState } from "react"
import { updateSettings } from "@/lib/actions"
import { UserSettings } from "@/lib/settings"

interface SettingsFormProps {
    initialSettings: UserSettings | null
    email: string
    initialOutlookUrl?: string
}

export function SettingsForm({ initialSettings, email, initialOutlookUrl }: SettingsFormProps) {
    const [startOfWeek, setStartOfWeek] = useState(initialSettings?.start_of_week || "monday")
    const [outlookUrl, setOutlookUrl] = useState(initialOutlookUrl || "")

    // Check if changed
    // Initial might be null, default is monday.
    const initialStart = initialSettings?.start_of_week || "monday"
    const isStartChanged = startOfWeek !== initialStart
    const isUrlChanged = outlookUrl !== (initialOutlookUrl || "")

    const isChanged = isStartChanged || isUrlChanged

    return (
        <form action={updateSettings} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                    type="text"
                    disabled
                    value={email}
                    className="w-full p-2 border rounded bg-slate-100 text-slate-500 cursor-not-allowed"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Start of Week</label>
                <div className="grid grid-cols-2 gap-4">
                    <label className={`
                        flex items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all
                        ${startOfWeek === 'monday'
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-200 hover:border-slate-300'
                        }
                    `}>
                        <input
                            type="radio"
                            name="startOfWeek"
                            value="monday"
                            checked={startOfWeek === 'monday'}
                            onChange={() => setStartOfWeek("monday")}
                            className="sr-only"
                        />
                        <span className="font-medium">Monday</span>
                    </label>

                    <label className={`
                        flex items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all
                        ${startOfWeek === 'sunday'
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-200 hover:border-slate-300'
                        }
                    `}>
                        <input
                            type="radio"
                            name="startOfWeek"
                            value="sunday"
                            checked={startOfWeek === 'sunday'}
                            onChange={() => setStartOfWeek("sunday")}
                            className="sr-only"
                        />
                        <span className="font-medium">Sunday</span>
                    </label>
                </div>
            </div>

            <div className="pt-6 border-t">
                <h2 className="text-lg font-medium text-slate-800 mb-4">Integrations</h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Outlook Calendar (ICS URL)</label>
                        <p className="text-sm text-slate-500 mb-2">
                            Paste your Outlook specific "Private Address" (ICS format) here to view your events.
                        </p>
                        <input
                            type="url"
                            name="outlookUrl"
                            value={outlookUrl}
                            onChange={(e) => setOutlookUrl(e.target.value)}
                            placeholder="https://outlook.office365.com/owa/calendar/..."
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                        {initialOutlookUrl && (
                            <button
                                type="button"
                                onClick={() => {
                                    setOutlookUrl("");
                                    // Trigger change detection? state update does it.
                                }}
                                className="text-xs text-red-600 hover:text-red-800 mt-2 hover:underline"
                            >
                                Remove / Clear URL
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t">
                <button
                    type="submit"
                    disabled={!isChanged}
                    className={`
                        w-full py-2 px-4 rounded font-medium transition
                        ${isChanged
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }
                    `}
                >
                    Save Changes
                </button>
            </div>
        </form>
    )
}
