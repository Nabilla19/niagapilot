import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { getOrders } from '@/lib/agent/po'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_: Request, { params }: Ctx) {
    const db = createClient(await cookies())
    const [order] = await getOrders(db, { id: (await params).id })
    return order ? NextResponse.json(order) : NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 })
}

export async function POST(request: Request, { params }: Ctx) {
    const { version, approve, reason } = await request.json()
    const db = createClient(await cookies())
    const { error } = await db.rpc('decide_po', { p_po: (await params).id, p_version: version, p_setuju: approve === true, p_alasan: reason ?? null })
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ success: true })
}
