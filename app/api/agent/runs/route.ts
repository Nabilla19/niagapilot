import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// POST /api/agent/runs - Mulai agen dengan tujuan
export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { goal } = body

        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: profile } = await supabase
            .from('users')
            .select('business_id')
            .eq('id', user.id)
            .single()

        if (!profile) return NextResponse.json({ error: 'Business not found' }, { status: 404 })

        // Simpan run ke tabel agent_runs
        const { data: run, error } = await supabase
            .from('agent_runs')
            .insert({
                business_id: profile.business_id,
                tujuan: goal,
                status: 'BERJALAN'
            })
            .select()
            .single()

        if (error) throw error

        return NextResponse.json({
            id: run.id,
            goal: run.tujuan,
            status: run.status,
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
                    outputSummary: 'Kas cukup',
                    status: 'BERJALAN'
                }
            ]
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
