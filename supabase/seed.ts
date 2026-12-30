import { createClient } from '@supabase/supabase-js'

// Script seed LENGKAP untuk mengisi data sintetis (30 hari transaksi)
// Jalankan dengan: export $(cat .env.local | xargs) && npx tsx supabase/seed.ts

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SECRET_KEY || ''

if (!supabaseUrl || !supabaseKey) {
    console.error('URL atau Secret Key Supabase tidak ditemukan di env.')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function seed() {
    console.log('Memulai seed data sintetis LENGKAP (30 hari)...')

    // 1. Usaha & Role
    const { data: biz } = await supabase.from('businesses').insert({
        nama: 'NiagaPilot Demo Store',
        jenis_wp: 'orang_pribadi',
        saldo_kas: 250000000,
        cadangan_minimum: 50000000
    }).select().single()

    if (!biz) return
    const businessId = biz.id

    // 2. Cabang
    const { data: branches } = await supabase.from('branches').insert([
        { business_id: businessId, nama: 'Pusat (Sudirman)', alamat: 'Jakarta Pusat' },
        { business_id: businessId, nama: 'Cabang (Melawai)', alamat: 'Jakarta Selatan' }
    ]).select()

    if (!branches) return

    // 3. Produk (Kategori Ritel: Sembako/Kebutuhan Harian)
    const productsData = [
        { sku: 'B-001', nama: 'Beras Premium 5kg', satuan: 'Pcs', harga_jual: 85000, berat: 5000 },
        { sku: 'M-001', nama: 'Minyak Goreng 2L', satuan: 'Pcs', harga_jual: 38000, berat: 2000 },
        { sku: 'G-001', nama: 'Gula Pasir 1kg', satuan: 'Pcs', harga_jual: 17500, berat: 1000 },
        { sku: 'T-001', nama: 'Telur Ayam 1kg', satuan: 'Pack', harga_jual: 28000, berat: 1000 },
        { sku: 'S-001', nama: 'Susu UHT 1L', satuan: 'Pcs', harga_jual: 22000, berat: 1000 },
        { sku: 'K-001', nama: 'Kopi Bubuk 200g', satuan: 'Pcs', harga_jual: 15000, berat: 200 },
        { sku: 'I-001', nama: 'Mie Instan (Karton)', satuan: 'Box', harga_jual: 115000, berat: 4000 },
        { sku: 'A-001', nama: 'Air Mineral 600ml (Karton)', satuan: 'Box', harga_jual: 45000, berat: 15000 },
        { sku: 'T-002', nama: 'Tepung Terigu 1kg', satuan: 'Pcs', harga_jual: 13000, berat: 1000 },
        { sku: 'S-002', nama: 'Sabun Cuci Piring 800ml', satuan: 'Pcs', harga_jual: 16000, berat: 800 }
    ].map(p => ({ ...p, business_id: businessId }))

    const { data: products } = await supabase.from('products').insert(productsData).select()
    if (!products) return

    // 4. Inventory
    const inventoryData = []
    for (const branch of branches) {
        for (const prod of products) {
            inventoryData.push({
                branch_id: branch.id,
                product_id: prod.id,
                stok: branch.nama.includes('Pusat') ? 100 : 40,
                reorder_point: 20
            })
        }
    }
    await supabase.from('inventory').insert(inventoryData)

    // 5. Vendors
    const { data: vendors } = await supabase.from('vendors').insert([
        { business_id: businessId, nama: 'IndoGrosir Supplier', lead_time_hari: 1 },
        { business_id: businessId, nama: 'Sembako Jaya Abadi', lead_time_hari: 2 }
    ]).select()

    if (!vendors) return

    // Vendor Products
    const vendorProducts = []
    for (const prod of products) {
        vendorProducts.push({
            vendor_id: vendors[0].id,
            product_id: prod.id,
            harga: Math.floor(prod.harga_jual * 0.85),
            min_order: 5
        })
    }
    await supabase.from('vendor_products').insert(vendorProducts)

    // 6. TRANSAKSI 30 HARI
    console.log('Menghasilkan transaksi 30 hari...')
    const saleItems: Array<{ sale_id: string; product_id: string; qty: number; harga: number }> = []
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 30)

    for (let i = 0; i < 30; i++) {
        const currentWaktu = new Date(startDate)
        currentWaktu.setDate(startDate.getDate() + i)

        for (const branch of branches) {
            const numSales = Math.floor(Math.random() * 5) + 2
            for (let s = 0; s < numSales; s++) {
                const saleTime = new Date(currentWaktu)
                saleTime.setHours(9 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60))

                let totalSale = 0
                const itemsInSale = []
                const numItems = Math.floor(Math.random() * 3) + 1
                const shuffledProducts = [...products].sort(() => 0.5 - Math.random())

                for (let k = 0; k < numItems; k++) {
                    const p = shuffledProducts[k]
                    const qty = Math.floor(Math.random() * 2) + 1
                    totalSale += qty * p.harga_jual
                    itemsInSale.push({ product_id: p.id, qty, harga: p.harga_jual })
                }

                const { data: sale } = await supabase.from('sales').insert({
                    branch_id: branch.id,
                    waktu: saleTime.toISOString(),
                    total: totalSale
                }).select().single()

                if (sale) {
                    itemsInSale.forEach(item => {
                        saleItems.push({ sale_id: sale.id, ...item })
                    })
                }
            }
        }
    }

    for (let i = 0; i < saleItems.length; i += 500) {
        await supabase.from('sale_items').insert(saleItems.slice(i, i + 500))
    }

    // 7. Skenario Pajak
    const lastMonth = new Date()
    lastMonth.setMonth(lastMonth.getMonth() - 1)
    const periodeLast = lastMonth.toISOString().slice(0, 7)

    await supabase.from('tax_records').insert({
        business_id: businessId,
        periode: periodeLast,
        omzet: 450000000,
        kena_pajak: 0,
        pph: 0,
        status: 'FINAL'
    })

    // 8. Skenario Kas Kurang
    await supabase.from('scheduled_bills').insert([
        {
            business_id: businessId,
            nama: 'Pelunasan Kredit Bank',
            jumlah: 180000000,
            jatuh_tempo: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
        }
    ])

    // 9. Buat Akun Demo (Owner & Cashier) di auth.users & public.users
    console.log('Membuat akun demo...')

    // Owner Demo
    const ownerId = '11111111-1111-1111-1111-111111111111'
    const cashierId = '22222222-2222-2222-2222-222222222222'

    // Masukkan ke auth.users (pakai service role bypass)
    await supabase.auth.admin.createUser({
        email: 'owner@niagapilot.ai',
        password: 'demo12345',
        email_confirm: true,
        user_metadata: { full_name: 'Budi Owner' }
    }).catch(() => console.log('Owner auth user mungkin sudah ada'))

    await supabase.auth.admin.createUser({
        email: 'cashier@niagapilot.ai',
        password: 'demo12345',
        email_confirm: true,
        user_metadata: { full_name: 'Siti Kasir' }
    }).catch(() => console.log('Cashier auth user mungkin sudah ada'))

    // Upsert ke public.users
    await supabase.from('users').upsert([
        { id: ownerId, business_id: businessId, role: 'owner' },
        { id: cashierId, business_id: businessId, role: 'cashier' }
    ], { onConflict: 'id' })

    console.log('Seed data 30 hari transaksi & Akun Demo SELESAI!')
}

seed()
