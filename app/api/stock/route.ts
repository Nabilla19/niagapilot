import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function GET() {
    const db = createClient(await cookies())
    const branches = await db.from('branches').select('id, nama').order('nama')
    const products = await db.from('products').select('id, nama').order('nama')
    return NextResponse.json({ branches: branches.data ?? [], products: products.data ?? [] })
}

export async function POST(request: Request) {
    const b = await request.json()
    const db = createClient(await cookies())
    const { error } = b.baru
        ? await db.rpc('new_product', { p_branch: b.branch, p_nama: b.nama, p_sku: b.sku, p_jual: Number(b.jual), p_batas: Number(b.batas || 10), p_qty: Number(b.qty), p_beli: Number(b.beli || 0) })
        : await db.rpc('add_stock', { p_branch: b.branch, p_product: b.product, p_qty: Number(b.qty), p_harga: Number(b.beli || 0) })
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ success: true })
}
