import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function GET() {
    const db = createClient(await cookies())
    const income = await db.from('sales').select('id, waktu, total').order('waktu', { ascending: false }).limit(20)
    const expenses = await db.from('expenses').select('*').order('tanggal', { ascending: false }).limit(50)
    const presets = await db.from('expense_presets').select('id, nama, jumlah').order('nama')
    const error = income.error ?? expenses.error ?? presets.error
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ income: income.data, expenses: expenses.data, presets: presets.data })
}

export async function POST(request: Request) {
    const { presetId, nama, jumlah, keterangan } = await request.json()
    const db = createClient(await cookies())
    if (!presetId) {
        const { error } = await db.from('expense_presets').upsert({ nama, jumlah: Number(jumlah) }, { onConflict: 'business_id,nama' })
        return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ success: true })
    }
    const { data: p } = await db.from('expense_presets').select('nama, jumlah').eq('id', presetId).single()
    if (!p) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 })
    const { error } = await db.from('expenses').insert({ kategori: p.nama, jumlah: p.jumlah, keterangan })
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ success: true })
}
