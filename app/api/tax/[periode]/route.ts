import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/tax/[periode] - Ringkasan pajak periode tertentu
export async function GET(
    request: Request,
    { params }: { params: Promise<{ periode: string }> }
) {
    try {
        const { periode } = await params
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: tax, error } = await supabase
            .from('tax_records')
            .select('*')
            .eq('periode', periode)
            .single()

        if (error) {
            // Jika data belum ada, kembalikan draf kosong/estimasi awal
            return NextResponse.json({
                data: {
                    period: periode,
                    monthRevenue: 0,
                    tax: 0,
                    status: 'DRAFT',
                    applicable: true,
                    taxpayerType: 'ORANG_PRIBADI'
                }
            })
        }

        // Map to frontend type
        return NextResponse.json({
            data: {
                period: tax.periode,
                monthRevenue: tax.omzet,
                tax: tax.pph,
                status: tax.status === 'FINAL' ? 'DISETUJUI' : 'DRAFT',
                applicable: true,
                taxpayerType: 'ORANG_PRIBADI'
            }
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
