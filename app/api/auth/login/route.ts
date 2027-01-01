import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: Request) {
    const { email, password } = await request.json().catch(() => ({}))
    if (!email || !password) {
        return NextResponse.json({ error: 'Email dan kata sandi wajib diisi' }, { status: 400 })
    }
    const supabase = createClient(await cookies())
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) {
        return NextResponse.json({ error: 'Email atau kata sandi salah' }, { status: 401 })
    }
    const { data: profile } = await supabase
        .from('users').select('business_id, role').eq('id', data.user.id).single()
    if (!profile) {
        await supabase.auth.signOut()
        return NextResponse.json({ error: 'Akun belum terdaftar di usaha mana pun' }, { status: 403 })
    }
    return NextResponse.json({
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.full_name ?? data.user.email,
        ...profile,
    })
}