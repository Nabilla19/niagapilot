import { NextResponse } from 'next/server'

// POST /api/mock/couriers - [SIMULASI] Tarif & estimasi kurir
export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { berat_gram } = body

        const beratKg = Math.ceil((berat_gram || 1000) / 1000)

        // Kembalikan opsi kurir tiruan
        const couriers = [
            { kode: 'JNE_REG', nama: 'JNE Reguler', tarif: beratKg * 10000, estimasi_hari: 2 },
            { kode: 'JNT_EZ', nama: 'J&T EZ', tarif: beratKg * 9000, estimasi_hari: 3 },
            { kode: 'GOSEND', nama: 'GoSend Instant', tarif: beratKg * 20000, estimasi_hari: 1 }
        ]

        return NextResponse.json({
            label: 'SIMULASI',
            couriers
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
