import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/inventory?branch_id=...
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const branch_id = searchParams.get('branch_id')

        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        let query = supabase.from('inventory').select(`
      stok,
      reorder_point,
      products (id, nama, sku)
    `)

        if (branch_id) {
            query = query.eq('branch_id', branch_id)
        }

        const { data, error } = await query
        if (error) throw error

        return NextResponse.json({ data })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}