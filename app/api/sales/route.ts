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

        // Hitung total
        let total = 0
        items.forEach((item: any) => {
            total += item.qty * item.harga
        })

        // 1. Insert ke tabel sales
        const { data: sale, error: saleErr } = await supabase
            .from('sales')
            .insert({ branch_id, total })
            .select()
            .single()

        if (saleErr) throw saleErr

        // 2. Insert ke sale_items & kurangi stok di inventory
        for (const item of items) {
            await supabase.from('sale_items').insert({
                sale_id: sale.id,
                product_id: item.product_id,
                qty: item.qty,
                harga: item.harga
            })

            // Kurangi stok di inventory
            // Ambil stok saat ini dulu
            const { data: inv } = await supabase
                .from('inventory')
                .select('stok')
                .eq('branch_id', branch_id)
                .eq('product_id', item.product_id)
                .single()

            if (inv) {
                const stokBaru = Math.max(0, inv.stok - item.qty)
                await supabase
                    .from('inventory')
                    .update({ stok: stokBaru })
                    .eq('branch_id', branch_id)
                    .eq('product_id', item.product_id)
            }
        }

        return NextResponse.json({ success: true, sale_id: sale.id, total })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
