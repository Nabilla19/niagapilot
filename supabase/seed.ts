import { createClient } from '@supabase/supabase-js'

// Script seed untuk mengisi data sintetis sesuai spesifikasi bagian 14
// Jalankan dengan: npx tsx supabase/seed.ts (setelah npm install tsx atau gunakan node)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://wqygjxpzcvoereeanaoy.supabase.co'
const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''

const supabase = createClient(supabaseUrl, supabaseKey)

async function seed() {
    console.log('Memulai seed data sintetis...')

    // 1. Buat Usaha
    const { data: biz, error: bizErr } = await supabase.from('businesses').insert({
        nama: 'Toko Makmur Jaya',
        jenis_wp: 'orang_pribadi',
        saldo_kas: 150000000, // 150 juta
        cadangan_minimum: 20000000
    }).select().single()

    if (bizErr) {
        console.error('Gagal buat business:', bizErr)
        return
    }
    const businessId = biz.id
    console.log('Usaha dibuat:', businessId)

    // 2. Buat 2 Cabang
    const { data: branches, error: branchErr } = await supabase.from('branches').insert([
        { business_id: businessId, nama: 'Cabang Pusat Sudirman', alamat: 'Jl. Jenderal Sudirman No. 10, Jakarta' },
        { business_id: businessId, nama: 'Cabang Melawai', alamat: 'Jl. Melawai Raya No. 5, Jakarta' }
    ]).select()

    if (branchErr) {
        console.error('Gagal buat branches:', branchErr)
        return
    }
    console.log('Cabang dibuat:', branches.length)

    // 3. Buat 20 Produk
    const produkList = Array.from({ length: 20 }, (_, i) => ({
        business_id: businessId,
        sku: `SKU-${100 + i}`,
        nama: `Produk Ritel ${i + 1}`,
        satuan: i < 10 ? 'Pcs' : 'Box',
        berat: 200 + (i * 50),
        harga_jual: 10000 + (i * 2500)
    }))

    const { data: products, error: prodErr } = await supabase.from('products').insert(produkList).select()
    if (prodErr) {
        console.error('Gagal buat products:', prodErr)
        return
    }
    console.log('Produk dibuat:', products.length)

    // 4. Buat Inventory (Stok & Reorder Point)
    // Skenario: 3 produk hampir habis dalam 48 jam (stok rendah)
    const inventoryData = []
    for (const branch of branches) {
        for (let i = 0; i < products.length; i++) {
            const prod = products[i]
            let stok = 50
            let reorder_point = 15

            // 3 produk hampir habis (misal index 0, 1, 2)
            if (i < 3) {
                stok = 2 // Hampir habis dalam 48 jam
                reorder_point = 20
            }

            inventoryData.push({
                branch_id: branch.id,
                product_id: prod.id,
                stok,
                reorder_point
            })
        }
    }

    const { error: invErr } = await supabase.from('inventory').insert(inventoryData)
    if (invErr) {
        console.error('Gagal buat inventory:', invErr)
        return
    }
    console.log('Inventory dibuat')

    // 5. Buat 3 Vendor
    const { data: vendors, error: vendErr } = await supabase.from('vendors').insert([
        { business_id: businessId, nama: 'PT Suplier Utama', lead_time_hari: 2 },
        { business_id: businessId, nama: 'CV Grosir Cepat', lead_time_hari: 1 },
        { business_id: businessId, nama: 'UD Vendor Kosong (Simulasi)', lead_time_hari: 3 }
    ]).select()

    if (vendErr) {
        console.error('Gagal buat vendors:', vendErr)
        return
    }
    console.log('Vendor dibuat:', vendors.length)

    // 6. Vendor Products (Hubungkan produk ke vendor)
    const vendorProductsData = []
    for (const prod of products) {
        vendorProductsData.push({
            vendor_id: vendors[0].id,
            product_id: prod.id,
            harga: prod.harga_jual * 0.7, // Modal 70% dari harga jual
            min_order: 10
        })
        vendorProductsData.push({
            vendor_id: vendors[1].id,
            product_id: prod.id,
            harga: prod.harga_jual * 0.72,
            min_order: 5
        })
    }
    await supabase.from('vendor_products').insert(vendorProductsData)
    console.log('Vendor products dibuat')

    // 7. Jadwal Tagihan (Skenario kas kurang)
    await supabase.from('scheduled_bills').insert([
        {
            business_id: businessId,
            nama: 'Sewa Toko Bulanan',
            jumlah: 135000000, // Membuat kas hampir habis jika ditambah tagihan ini
            jatuh_tempo: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
        }
    ])
    console.log('Scheduled bills dibuat')

    console.log('Seed data sintetis SELESAI!')
}

seed()
