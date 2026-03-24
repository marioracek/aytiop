
import Link from "next/link"
import { AuthButton } from "@/components/auth-button"
import { Settings } from "lucide-react"

interface AppHeaderProps {
    userEmail: string | null | undefined
    showSettingsIcon?: boolean
}

export function AppHeader({ userEmail, showSettingsIcon = false }: AppHeaderProps) {
    return (
        <header className="bg-white border-b sticky top-0 z-10 px-8 py-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard"
                    className="text-xl font-bold text-slate-800 hover:text-blue-600 transition"
                >
                    Life Organizer
                </Link>
            </div>

            <div className="flex items-center gap-6 text-sm">
                {userEmail && (
                    <span className="text-slate-500">
                        Signed in as <span className="text-slate-800 font-medium">{userEmail}</span>
                    </span>
                )}

                <AuthButton />

                {showSettingsIcon && (
                    <Link
                        href="/settings"
                        className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-full transition"
                        title="Settings"
                    >
                        <Settings size={20} />
                    </Link>
                )}
            </div>
        </header>
    )
}
