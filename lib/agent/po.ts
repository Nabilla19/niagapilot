import type { SupabaseClient } from '@supabase/supabase-js'
import type { PurchaseOrder } from '@/lib/types'
import { cashAvailable } from './run'

export async function getOrders(db: SupabaseClient, filter: { id?: string; status?: string }): Promise<PurchaseOrder[]> {
    let q = db.from('purchase_orders').select('*, vendors(nama, lead_time_hari, telepon), branches(nama), po_items(product_id, qty, harga, products(nama))')
    if (filter.id) q = q.eq('id', filter.id)
    if (filter.status) q = q.eq('status', filter.status)
    const { data, error } = await q
    if (error) throw new Error(error.message)
    const cash = await cashAvailable(db)
    const { data: inv } = await db.from('inventory').select('branch_id, product_id, stok, reorder_point')
    const since = new Date(Date.now() - 28 * 864e5).toISOString()
    const { data: sold } = await db.from('sale_items').select('product_id, qty, sales!inner(branch_id, waktu)').gte('sales.waktu', since)
    return data.map((p: any) => {
        // Barang paling kritis di pesanan ini
        const low: any = (inv ?? []).filter((r: any) => r.branch_id === p.branch_id && p.po_items.some((i: any) => i.product_id === r.product_id))
            .sort((a: any, b: any) => a.stok - b.stok)[0]
        const avg = (sold ?? []).filter((s: any) => s.product_id === low?.product_id && s.sales.branch_id === p.branch_id)
            .reduce((n: number, s: any) => n + s.qty, 0) / 28
        return {
        vendorPhone: p.vendors.telepon,
        id: p.id, code: 'PO-' + p.id.slice(0, 8).toUpperCase(), version: p.version, status: p.status,
        vendorName: p.vendors.nama, etaDays: p.vendors.lead_time_hari, courierName: p.kurir, branchName: p.branches.nama,
        items: p.po_items.map((i: any) => ({ productId: i.product_id, name: i.products.nama, qty: i.qty, unitPrice: i.harga })),
        shippingCost: p.ongkir, total: p.total, cashAvailable: cash, agentRunId: p.agent_run_id, rejectReason: p.reject_reason,
        stock: low?.stok ?? 0, reorderPoint: low?.reorder_point ?? 0, avgDailySales: avg, daysUntilEmpty: avg ? (low?.stok ?? 0) / avg : 0, supplierOptions: [], courierOptions: [], deferredItems: [],
        adjustmentNote: 'Ongkir masih simulasi.',
    }})
}
