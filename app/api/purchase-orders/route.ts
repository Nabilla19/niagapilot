import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { getOrders } from '@/lib/agent/po'

export async function GET(request: Request) {
    const db = createClient(await cookies())
    const status = new URL(request.url).searchParams.get('status') ?? undefined
    return NextResponse.json({ data: await getOrders(db, { status }) })
}
