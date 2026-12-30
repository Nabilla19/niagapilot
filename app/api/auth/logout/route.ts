import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// POST /api/auth/logout - Hapus cookie session
export async function POST() {
    try {
        const cookieStore = await cookies()
        cookieStore.delete('niagapilot_user_id')
        cookieStore.delete('niagapilot_role')
        cookieStore.delete('niagapilot_email')

        return NextResponse.json({ success: true })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
