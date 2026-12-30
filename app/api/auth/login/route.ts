import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// POST /api/auth/login - Auto-bootstrap bisnis, cabang, produk, dan pastikan role owner/kasir akurat
export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { email, password } = body

        if (!email) {
            return NextResponse.json({ error: 'Email wajib diisi' }, { status: 400 })
        }

        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)

        // 1. Cek / Buat Business
        let { data: biz } = await supabase.from('businesses').select('id').limit(1).single()
        let businessId = biz?.id

        if (!businessId) {
            const { data: newBiz } = await supabase.from('businesses').insert({
                nama: 'NiagaPilot Demo Store',
                jenis_wp: 'orang_pribadi',
                saldo_kas: 250000000,
                cadangan_minimum: 50000000
            }).select().single()
            businessId = newBiz?.id

            // Buat default cabang jika belum ada
            if (businessId) {
                const { data: branch1 } = await supabase.from('branches').insert({
                    business_id: businessId,
                    nama: 'Cabang Utama Sudirman',
                    alamat: 'Jl. Jend. Sudirman No. 123, Jakarta'
                }).select().single()

                const { data: branch2 } = await supabase.from('branches').insert({
                    business_id: businessId,
                    nama: 'Cabang Senopati',
                    alamat: 'Jl. Senopati Raya No. 45, Jakarta'
                }).select().single()

                // Buat beberapa produk demo
                const { data: prod } = await supabase.from('products').insert({
                    business_id: businessId,
                    sku: 'BRG-001',
                    nama: 'Kopi Susu Literan',
                    satuan: 'Botol',
                    berat: 500,
                    harga_jual: 45000
                }).select().single()

                if (branch1 && prod) {
                    await supabase.from('inventory').insert({
                        branch_id: branch1.id,
                        product_id: prod.id,
                        stok: 50,
                        reorder_point: 10
                    })
                }
            }
        }

        // Tentukan role: jika email mengandung 'cashier' atau 'kasir' maka cashier, selain itu owner
        const isCashier = email.toLowerCase().includes('cashier') || email.toLowerCase().includes('kasir')
        const role = isCashier ? 'cashier' : 'owner'
        const userId = isCashier
            ? '22222222-2222-2222-2222-222222222222'
            : '11111111-1111-1111-1111-111111111111'

        // 2. Upsert user ke public.users
        await supabase.from('users').upsert({
            id: userId,
            business_id: businessId,
            role: role,
            email: email,
            password: password || 'demo1234'
        }, { onConflict: 'id' })

        // 3. Set cookies session
        cookieStore.set('niagapilot_user_id', userId, { path: '/' })
        cookieStore.set('niagapilot_role', role, { path: '/' })
        cookieStore.set('niagapilot_email', email, { path: '/' })

        return NextResponse.json({
            success: true,
            user: {
                id: userId,
                email,
                role,
                business_id: businessId
            }
        })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
