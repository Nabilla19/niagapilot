import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
    const db = createClient(await cookies())
    const { error } = await db.rpc('advance_po', { p_po: (await params).id, p_to: 'TERKIRIM' })
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ success: true })
}
