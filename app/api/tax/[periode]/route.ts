import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function GET(_: Request, { params }: { params: Promise<{ periode: string }> }) {
    const { periode } = await params
    const db = createClient(await cookies())
    const { data: biz } = await db.from('businesses').select('jenis_wp').single()
    if (!biz) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const [y, m] = periode.split('-').map(Number)
    // Batas bulan dalam WIB
    const start = (month: number) => new Date(Date.UTC(y, month, 1, -7)).toISOString()
    let previous = 0, month = 0
    for (let from = 0; ; from += 1000) {
        const { data } = await db.from('sales').select('total, waktu')
            .gte('waktu', start(0)).lt('waktu', start(m)).order('id').range(from, from + 999)
        for (const s of data ?? []) {
            if (new Date(s.waktu) < new Date(start(m - 1))) previous += Number(s.total)
            else month += Number(s.total)
        }
        if ((data?.length ?? 0) < 1000) break
    }
    const cumulative = previous + month
    const pt = /PT/i.test(biz.jenis_wp)
    const applicable = cumulative <= 4_800_000_000
    const taxableBase = !applicable ? 0 : pt ? month : Math.max(0, cumulative - Math.max(previous, 500_000_000))
    const { data: payments } = await db.from('expenses').select('jumlah').eq('kategori', 'Pajak').eq('keterangan', `PPh Final ${periode}`)
    const paid = (payments ?? []).reduce((n, p) => n + Number(p.jumlah), 0)
    return NextResponse.json({ data: {
        period: periode, version: 1, taxpayerType: pt ? 'PT_PERORANGAN' : 'ORANG_PRIBADI', applicable,
        notApplicableReason: applicable ? undefined : 'Omzet di atas Rp4,8 miliar. Hubungi konsultan pajak.',
        monthRevenue: month, previousCumulative: previous, cumulative, taxableBase,
        tax: Math.round(taxableBase * 0.005), paid, due: Math.max(0, Math.round(taxableBase * 0.005) - paid),
    } })
}

// Bayar = owner menyetujui, lalu dicatat sebagai pengeluaran (setoran asli tetap lewat DJP)
export async function POST(request: Request, ctx: { params: Promise<{ periode: string }> }) {
    const res = await GET(request, ctx)
    if (!res.ok) return res
    const { data } = await res.json()
    if (!data.applicable || data.due <= 0) return NextResponse.json({ error: 'Tidak ada pajak yang perlu dibayar' }, { status: 400 })
    const db = createClient(await cookies())
    const approval = await db.rpc('save_tax', {
        p_periode: data.period, p_omzet: data.monthRevenue, p_kena: Math.round(data.taxableBase), p_pph: data.tax, p_setuju: true,
    })
    const error = approval.error
        ?? (await db.from('expenses').insert({ kategori: 'Pajak', jumlah: data.due, keterangan: `PPh Final ${data.period}` })).error
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ success: true })
}
