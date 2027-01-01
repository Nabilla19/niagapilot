import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function GET() {
    const supabase = createClient(await cookies())
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { data: profile } = await supabase
        .from('users').select('business_id, role').eq('id', user.id).single()
    if (!profile) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.full_name ?? user.email,
        ...profile,
    })
}