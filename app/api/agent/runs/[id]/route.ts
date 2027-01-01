import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

const rupiah = (n: number) => 'Rp' + Number(n).toLocaleString('id-ID')

// Ubah data mentah agen menjadi [judul, yang dilakukan, hasil]
function ringkas(tool: string, out: any): [string, string, string] {
    const gagal = out?.error ? 'Langkah ini gagal.' : null
    if (tool === 'get_low_stock')
        return ['Cek stok', 'Mencari barang yang hampir habis di semua cabang',
            gagal ?? (out.length ? `${out.length} barang perlu dipesan: ` + out.slice(0, 5).map((r: any) => `${r.products?.nama} (sisa ${r.stok})`).join(', ') + (out.length > 5 ? ', dan lainnya' : '') : 'Tidak ada barang baru untuk dipesan. Barang yang sudah ada di pesanan berjalan dilewati, cek menu Persetujuan.')]
    if (tool === 'get_vendor_options')
        return ['Bandingkan pemasok', 'Melihat harga dan lama pengiriman',
            gagal ?? `${out.length} penawaran dari ${new Set(out.map((r: any) => r.vendor_id)).size} pemasok`]
    if (tool === 'check_cash_budget')
        return ['Cek kas', 'Menghitung uang yang boleh dipakai', gagal ?? `Kas tersedia ${rupiah(out.kas_tersedia)}`]
    if (tool === 'create_purchase_order_draft')
        return ['Buat draf pesanan', 'Menyusun pesanan ke pemasok', gagal ?? 'Draf dibuat, menunggu persetujuan Anda']
    return [tool, '', gagal ?? 'Selesai']
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const db = createClient(await cookies())
    const { data: run } = await db.from('agent_runs').select('*, agent_steps(*)').eq('id', id).single()
    if (!run) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 })
    const steps = run.agent_steps.sort((a: any, b: any) => a.urutan - b.urutan).map((s: any) => {
        const [title, inputSummary, outputSummary] = ringkas(s.tool, s.output)
        return {
            id: String(s.urutan), tool: s.tool, title, inputSummary, outputSummary,
            status: s.output?.error ? 'GAGAL' : 'SELESAI', errorMessage: s.output?.error,
            // pesan asli ditampilkan di kartu
        }
    })
    const poId = run.agent_steps.find((s: any) => s.output?.po_id)?.output.po_id
    return NextResponse.json({ id: run.id, goal: run.tujuan, status: run.status, steps, poId })
}
