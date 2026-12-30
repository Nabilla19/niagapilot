import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/dashboard - Ringkasan data (mendukung auth kustom)
export async function GET() {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user } } = await supabase.auth.getUser()
        const customUserId = cookieStore.get('niagapilot_user_id')?.value

        if (!user && !customUserId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userId = user?.id || customUserId

        // 1. Ambil detail business
        const { data: profile } = await supabase
            .from('users')
            .select('business_id')
            .eq('id', userId)
            .single()

        if (!profile) return NextResponse.json({ error: 'Business not found' }, { status: 404 })

        const { data: biz } = await supabase
            .from('businesses')
            .select('saldo_kas')
            .eq('id', profile.business_id)
            .single()

        // 2. Hitung Omzet Bulan Ini
        const firstDayOfMonth = new Date()
        firstDayOfMonth.setDate(1)
        firstDayOfMonth.setHours(0, 0, 0, 0)

        const { data: sales } = await supabase
            .from('sales')
            .select('total')
            .gte('waktu', firstDayOfMonth.toISOString())

        const monthRevenue = sales?.reduce((sum, s) => sum + s.total, 0) || 0

        // 3. Hitung Stok Kritis
        const { count: criticalCount } = await supabase
            .from('inventory')
            .select('*', { count: 'exact', head: true })
            .filter('stok', 'lte', 'reorder_point')

        // 4. Hitung Pesanan Menunggu
        const { count: pendingCount } = await supabase
            .from('purchase_orders')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'MENUNGGU_PERSETUJUAN')

        return NextResponse.json({
            monthRevenue,
            cashAvailable: biz?.saldo_kas || 0,
            criticalCount: criticalCount || 0,
            pendingCount: pendingCount || 0
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
