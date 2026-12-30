import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/agent/runs/[id] - Status dan langkah agen
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: run, error } = await supabase
            .from('agent_runs')
            .select('*')
            .eq('id', id)
            .single()

        if (error || !run) {
            return NextResponse.json({ error: 'Agent run tidak ditemukan' }, { status: 404 })
        }

        return NextResponse.json({
            data: {
                id: run.id,
                goal: run.tujuan,
                status: run.status === 'SELESAI' ? 'SELESAI' : 'BERJALAN',
                steps: [
                    {
                        id: 'step-1',
                        tool: 'get_stock_levels',
                        title: 'Memeriksa tingkat stok cabang',
                        inputSummary: 'Cabang aktif',
                        outputSummary: 'Stok diperiksa',
                        status: 'SELESAI'
                    },
                    {
                        id: 'step-2',
                        tool: 'check_cash_budget',
                        title: 'Memeriksa ketersediaan kas & pajak',
                        inputSummary: 'Tanggal hari ini',
                        outputSummary: 'Kas cukup, draf PO dibuat',
                        status: 'SELESAI'
                    }
                ]
            }
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
