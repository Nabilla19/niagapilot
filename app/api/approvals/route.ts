import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/approvals - Daftar purchase order yang menunggu persetujuan (Gerbang 1)
export async function GET() {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user } } = await supabase.auth.getUser()
        const customUserId = cookieStore.get('niagapilot_user_id')?.value

        if (!user && !customUserId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: pos, error } = await supabase
            .from('purchase_orders')
            .select('id, status, total, created_at')
            .eq('status', 'MENUNGGU_PERSETUJUAN')

        if (error) throw error

        return NextResponse.json({ data: pos })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
