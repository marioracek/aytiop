"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, LayoutDashboard, CheckSquare, Calendar as CalendarIcon, LogOut, Settings, User } from "lucide-react"
import { signOut } from "next-auth/react"

interface SidebarProps {
    userEmail?: string | null
    tickTickConnected: boolean
    tickTickAuthUrl: string
    stats: {
        google: number
        outlook: number
        ticktick: number
    }
}

export function Sidebar({ userEmail, tickTickConnected, tickTickAuthUrl, stats }: SidebarProps) {
    const [isCollapsed, setIsCollapsed] = React.useState(false)

    // Load state from local storage on mount
    React.useEffect(() => {
        const saved = localStorage.getItem("sidebar-collapsed")
        if (saved) {
            setIsCollapsed(saved === "true")
        }
    }, [])

    const toggleSidebar = () => {
        const newState = !isCollapsed
        setIsCollapsed(newState)
        localStorage.setItem("sidebar-collapsed", String(newState))
    }

    return (
        <div className={`relative bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ${isCollapsed ? "w-16" : "w-64"}`}>
            {/* Header / Logo */}
            <div className={`h-16 flex items-center border-b border-slate-100 ${isCollapsed ? "justify-center" : "px-6"}`}>
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <LayoutDashboard className="text-white w-5 h-5" />
                </div>
                {!isCollapsed && (
                    <span className="ml-3 font-bold text-slate-800 text-lg whitespace-nowrap overflow-hidden">
                        Life Organizer
                    </span>
                )}
            </div>

            {/* Navigation / Main Content */}
            <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2">
                {/* Dashboard Link (Active styling) */}
                <div className={`px-3 ${isCollapsed ? "flex justify-center" : ""}`}>
                    <div className={`flex items-center p-2 rounded-lg bg-blue-50 text-blue-700 ${isCollapsed ? "justify-center" : ""}`}>
                        <CalendarIcon className="w-5 h-5" />
                        {!isCollapsed && <span className="ml-3 font-medium">Dashboard</span>}
                    </div>
                </div>

                {/* Divider */}
                <div className="my-2 border-t border-slate-100 mx-4" />

                {/* Stats Section (only regular view) */}
                {!isCollapsed && (
                    <div className="px-6 py-2 space-y-4">
                        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overview</h3>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center text-slate-600">
                                    <div className="w-2 h-2 rounded-full bg-blue-500 mr-2" />
                                    Google
                                </div>
                                <span className="font-semibold text-slate-700">{stats.google}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center text-slate-600">
                                    <div className="w-2 h-2 rounded-full bg-cyan-500 mr-2" />
                                    Outlook
                                </div>
                                <span className="font-semibold text-slate-700">{stats.outlook}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center text-slate-600">
                                    <div className="w-2 h-2 rounded-full bg-red-500 mr-2" />
                                    TickTick
                                </div>
                                <span className="font-semibold text-slate-700">{stats.ticktick}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Integration Status for Collapsed View - Simple Dot? */}
                {isCollapsed && (
                    <div className="flex flex-col items-center gap-2 mt-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500" title={`Google: ${stats.google}`} />
                        <div className="w-2 h-2 rounded-full bg-cyan-500" title={`Outlook: ${stats.outlook}`} />
                        <div className="w-2 h-2 rounded-full bg-red-500" title={`TickTick: ${stats.ticktick}`} />
                    </div>
                )}

                {/* TickTick Action */}
                <div className={`mt-auto px-3 ${isCollapsed ? "flex justify-center" : ""}`}>
                    {!tickTickConnected ? (
                        <a
                            href={tickTickAuthUrl}
                            className={`flex items-center justify-center p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition ${isCollapsed ? "w-10 h-10" : "w-full"}`}
                            title="Connect TickTick"
                        >
                            <CheckSquare className="w-5 h-5" />
                            {!isCollapsed && <span className="ml-3 font-medium">Connect TickTick</span>}
                        </a>
                    ) : (
                        <div className={`flex items-center p-2 rounded-lg bg-green-50 text-green-700 border border-green-200 ${isCollapsed ? "justify-center w-10 h-10" : ""}`} title="TickTick Connected">
                            <CheckSquare className="w-5 h-5" />
                            {!isCollapsed && <span className="ml-3 font-medium text-sm">TickTick Active</span>}
                        </div>
                    )}
                </div>
            </div>

            {/* Footer / User Profile */}
            <div className="border-t border-slate-200 p-4">
                <div className={`flex items-center ${isCollapsed ? "justify-center flex-col gap-4" : "justify-between"}`}>
                    {!isCollapsed ? (
                        <div className="flex items-center min-w-0">
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
                                <User className="w-4 h-4" />
                            </div>
                            <div className="ml-3 overflow-hidden">
                                <p className="text-sm font-medium text-slate-700 truncate">{userEmail}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500" title={userEmail || "User"}>
                            <User className="w-4 h-4" />
                        </div>
                    )}

                    <div className={`flex items-center ${isCollapsed ? "flex-col gap-2" : "gap-1"}`}>
                        {/* Settings - Optional */}
                        <Link href="/settings" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition" title="Settings">
                            <Settings className="w-4 h-4" />
                        </Link>

                        <button
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Sign Out"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Collapse Toggle - Centered in collapsed mode, or at right in open? Let's put it absolute on the border */}
                <button
                    onClick={toggleSidebar}
                    className="absolute -right-3 top-10 bg-white border border-slate-200 shadow-sm rounded-full p-1 text-slate-500 hover:text-blue-600 transition z-50 lg:flex hidden"
                >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>
            </div>

            {/* Mobile Toggle separate? Or let the absolute one work? The absolute one relies on parent relative. The parent is flex-col. */}
            {/* We need the parent sidebar div to be relative for the button to position correctly */}
        </div>
    )
}
