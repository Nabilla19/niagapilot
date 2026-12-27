import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// POST /api/sales/import - Impor CSV Transaksi
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { branch_id, csv_data } = body // csv_data: string CSV atau array baris

        // Contoh parser sederhana untuk format baris CSV: product_sku,qty,harga
        // Atau terima array JSON hasil parse frontend
        if (!branch_id || !csv_data) {
            return NextResponse.json({ error: 'Data CSV atau branch_id tidak lengkap' }, { status: 400 })
        }

        // Proses import (asumsi csv_data sudah diparse jadi array oleh frontend)
        // Format: [{ sku, qty, harga }]
        let successCount = 0
        for (const row of csv_data) {
            // Cari product_id berdasarkan SKU dan business user
            const { data: userBiz } = await supabase.from('users').select('business_id').eq('id', user.id).single()
            if (!userBiz) continue

            const { data: prod } = await supabase
                .from('products')
                .select('id')
                .eq('business_id', userBiz.business_id)
                .eq('sku', row.sku)
                .single()

            if (prod) {
                // Catat penjualan per baris atau kumpulkan ke satu sales
                const total = row.qty * row.harga
                const { data: sale } = await supabase
                    .from('sales')
                    .insert({ branch_id, total })
                    .select()
                    .single()

                if (sale) {
                    await supabase.from('sale_items').insert({
                        sale_id: sale.id,
                        product_id: prod.id,
                        qty: row.qty,
                        harga: row.harga
                    })

                    // Kurangi stok
                    const { data: inv } = await supabase
                        .from('inventory')
                        .select('stok')
                        .eq('branch_id', branch_id)
                        .eq('product_id', prod.id)
                        .single()

                    if (inv) {
                        const stokBaru = Math.max(0, inv.stok - row.qty)
                        await supabase
                            .from('inventory')
                            .update({ stok: stokBaru })
                            .eq('branch_id', branch_id)
                            .eq('product_id', prod.id)
                    }
                    successCount++
                }
            }
        }

        return NextResponse.json({ success: true, imported_rows: successCount })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
