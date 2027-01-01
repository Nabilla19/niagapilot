import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// POST /api/sales - Catat transaksi POS & kurangi stok otomatis
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        // Cek auth user
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { branch_id, items } = body // items: [{ product_id, qty, harga }]

        if (!branch_id || !items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'Data transaksi tidak lengkap' }, { status: 400 })
        }

        // Harga, total, dan stok dihitung di database dalam satu transaksi
        const { data, error } = await supabase.rpc('create_sale', { p_branch_id: branch_id, p_items: items })
        if (error) return NextResponse.json({ error: error.message }, { status: 400 })

        return NextResponse.json({ success: true, ...data })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}