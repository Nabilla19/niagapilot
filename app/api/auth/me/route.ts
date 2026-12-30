import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/auth/me - Cek session user dari cookie public.users
export async function GET() {
    try {
        const cookieStore = await cookies()
        const userId = cookieStore.get('niagapilot_user_id')?.value
        const userRole = cookieStore.get('niagapilot_role')?.value || 'owner'
        const userEmail = cookieStore.get('niagapilot_email')?.value || 'owner@demo.test'

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const supabase = createClient(cookieStore)
        const { data: profile } = await supabase
            .from('users')
            .select('business_id, role, email')
            .eq('id', userId)
            .single()

        return NextResponse.json({
            id: userId,
            email: profile?.email || userEmail,
            name: profile?.role === 'owner' ? 'Budi Owner' : 'Siti Kasir',
            role: profile?.role || userRole,
            business_id: profile?.business_id
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
