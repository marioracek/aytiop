
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { exchangeTickTickCode } from "@/lib/ticktick"
import { saveIntegrationToken } from "@/lib/integrations"

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get("code")
    const error = searchParams.get("error")

    if (error) {
        return NextResponse.json({ error }, { status: 400 })
    }

    if (!code) {
        return NextResponse.json({ error: "No code provided" }, { status: 400 })
    }

    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) {
        return NextResponse.redirect(new URL("/", request.url))
    }

    try {
        const tokenData = await exchangeTickTickCode(code)

        // Save to DB
        await saveIntegrationToken(
            session.user.email,
            "ticktick",
            tokenData.access_token,
            tokenData.refresh_token,
            tokenData.expires_in
        )

        // Redirect back to dashboard
        return NextResponse.redirect(new URL("/dashboard", request.url))
    } catch (err: any) {
        console.error("TickTick Callback Error:", err)
        return NextResponse.json({
            error: "Failed to exchange token",
            details: err?.message || String(err)
        }, { status: 500 })
    }
}
