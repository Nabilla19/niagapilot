import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { getOrders } from '@/lib/agent/po'

export async function GET() {
    const db = createClient(await cookies())
    const { data: { user } } = await db.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ data: await getOrders(db, { status: 'MENUNGGU_PERSETUJUAN' }) })
}
