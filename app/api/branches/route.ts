import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/branches - Daftar cabang milik business user (mendukung auth cookie kustom & Supabase Auth)
export async function GET() {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        // Cek auth melalui supabase.auth atau cookie kustom niagapilot_user_id
        const { data: { user } } = await supabase.auth.getUser()
        const customUserId = cookieStore.get('niagapilot_user_id')?.value

        if (!user && !customUserId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: branches, error } = await supabase
            .from('branches')
            .select('id, name:nama')

        if (error) throw error

        return NextResponse.json({ data: branches })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
