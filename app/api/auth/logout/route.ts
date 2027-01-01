import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function POST() {
    const supabase = createClient(await cookies())
    await supabase.auth.signOut()
    return NextResponse.json({ success: true })
}