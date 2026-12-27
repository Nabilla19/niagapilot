import { NextResponse } from 'next/server'

// POST /api/mock/billing - [SIMULASI] Generate draf kode e-Billing pajak
export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { pph_amount, periode } = body

        // Buat kode billing acak 15 digit (simulasi DJP)
        const randomBillingCode = Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join('')

        return NextResponse.json({
            label: 'SIMULASI',
            kode_ebilling: randomBillingCode,
            periode,
            pph_amount,
            status: 'MENUNGGU_PEMBAYARAN',
            expired_at: new Date(Date.now() + 86400000 * 7).toISOString() // 7 hari
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
