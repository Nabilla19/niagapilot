import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// POST /api/purchase-orders/[id]/receive - Terima barang, stok bertambah, cegah dobel
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: po_id } = await params
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 1. Ambil data PO
        const { data: po, error: poErr } = await supabase
            .from('purchase_orders')
            .select('*')
            .eq('id', po_id)
            .single()

        if (poErr || !po) {
            return NextResponse.json({ error: 'Purchase Order tidak ditemukan' }, { status: 404 })
        }

        // Cek apakah status sudah DITERIMA (cegah dobel)
        if (po.status === 'DITERIMA') {
            return NextResponse.json({ error: 'Barang untuk PO ini sudah pernah diterima sebelumnya (cegah dobel)' }, { status: 400 })
        }

        // Cek apakah status valid untuk diterima (misal: TERKIRIM atau DISETUJUI)
        if (po.status !== 'TERKIRIM' && po.status !== 'DISETUJUI') {
            return NextResponse.json({ error: `Status PO saat ini (${po.status}) tidak dapat diterima` }, { status: 400 })
        }

        // 2. Ambil item PO
        const { data: items, error: itemErr } = await supabase
            .from('po_items')
            .select('*')
            .eq('po_id', po_id)

        if (itemErr || !items) {
            return NextResponse.json({ error: 'Item PO tidak ditemukan' }, { status: 404 })
        }

        // 3. Tambah stok di inventory per item
        for (const item of items) {
            // Cek stok saat ini di cabang tujuan PO
            const { data: inv } = await supabase
                .from('inventory')
                .select('stok')
                .eq('branch_id', po.branch_id)
                .eq('product_id', item.product_id)
                .single()

            if (inv) {
                const stokBaru = inv.stok + item.qty
                await supabase
                    .from('inventory')
                    .update({ stok: stokBaru })
                    .eq('branch_id', po.branch_id)
                    .eq('product_id', item.product_id)
            } else {
                // Kalau belum ada row inventory, insert baru
                await supabase.from('inventory').insert({
                    branch_id: po.branch_id,
                    product_id: item.product_id,
                    stok: item.qty,
                    reorder_point: 10
                })
            }
        }

        // 4. Update status PO menjadi DITERIMA
        const { error: updateErr } = await supabase
            .from('purchase_orders')
            .update({ status: 'DITERIMA' })
            .eq('id', po_id)

        if (updateErr) throw updateErr

        return NextResponse.json({
            success: true,
            message: 'Barang berhasil diterima, stok cabang bertambah, status PO diperbarui menjadi DITERIMA.'
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
