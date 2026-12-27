import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// GET /api/mock/vendors - [SIMULASI] Daftar katalog & lead time vendor
export async function GET(request: Request) {
    try {
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        const { data: vendors, error } = await supabase.from('vendors').select(`
      id,
      nama,
      lead_time_hari,
      vendor_products (
        harga,
        min_order,
        products (id, sku, nama)
      )
    `)

        if (error) throw error

        return NextResponse.json({
            label: 'SIMULASI',
            vendors
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
