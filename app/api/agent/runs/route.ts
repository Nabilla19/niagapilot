import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { runAgent } from '@/lib/agent/run'

export async function GET() {
    const db = createClient(await cookies())
    const { data } = await db.from('agent_runs').select('id').order('created_at', { ascending: false }).limit(1).maybeSingle()
    return NextResponse.json({ id: data?.id ?? null })
}

export async function POST(request: Request) {
    const { goal } = await request.json()
    const db = createClient(await cookies())
    const { data: { user } } = await db.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { data: me } = await db.from('users').select('business_id, role').eq('id', user.id).single()
    if (me?.role !== 'owner') return NextResponse.json({ error: 'Hanya owner' }, { status: 403 })

    const { data: run, error } = await db.from('agent_runs')
        .insert({ business_id: me.business_id, tujuan: String(goal).slice(0, 500) }).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    let status = 'SELESAI'
    try {
        await runAgent(db, run.id, run.tujuan)
    } catch (e) {
        console.error(e)
        status = 'GAGAL'
        // Simpan penyebabnya supaya tampil di halaman agen
        await db.from('agent_steps').insert({ run_id: run.id, urutan: 99, tool: 'gemini', output: { error: String((e as Error).message).slice(0, 400) } })
    }
    await db.from('agent_runs').update({ status }).eq('id', run.id)
    return NextResponse.json({ id: run.id, goal: run.tujuan, status, steps: [] })
}
