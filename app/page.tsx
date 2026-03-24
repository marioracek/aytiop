
import { AuthButton } from "@/components/auth-button"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-slate-50">
      <h1 className="text-4xl font-bold mb-8 text-slate-900">Life Organizer</h1>
      <p className="mb-8 text-xl text-center max-w-lg text-slate-600">
        Unified dashboard for TickTick and Google Calendar.
      </p>
      <AuthButton />
    </main>
  )
}
