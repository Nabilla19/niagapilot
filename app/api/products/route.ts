import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/products - Daftar produk
export async function GET() {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user } } = await supabase.auth.getUser()
        const customUserId = cookieStore.get('niagapilot_user_id')?.value

        if (!user && !customUserId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: products, error } = await supabase
            .from('products')
            .select('*')

        if (error) throw error

        const mapped = (products ?? []).map(p => ({
            id: p.id,
            sku: p.sku,
            name: p.nama,
            unit: p.satuan,
            weight: p.berat,
            price: p.harga_jual
        }))

        return NextResponse.json({ data: mapped })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
