'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getBranches,
  getInventory,
  getShippingOrders,
  receiveOrder,
} from '@/lib/api';
import type { Branch, InventoryItem, PurchaseOrder } from '@/lib/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { StatusText } from '@/components/shared/StatusText';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';

const statusOrder: Record<string, number> = { KRITIS: 0, MENIPIS: 1, AMAN: 2 };

export default function InventoryPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [branchId, setBranchId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  const { data: branches, isLoading: loadingBranches } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
  });

  const { data: inventory, isLoading: loadingInv } = useQuery({
    queryKey: ['inventory', branchId],
    queryFn: () => getInventory(branchId),
    enabled: !!branchId,
  });

  const { data: shippingOrders } = useQuery({
    queryKey: ['shipping-orders'],
    queryFn: getShippingOrders,
  });

  const receiveMutation = useMutation({
    mutationFn: (id: string) => receiveOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    },
  });

  const filtered = useMemo(() => {
    let items = (inventory ?? []).slice();
    if (search) {
      const q = search.toLowerCase();
      items = items.filter((i: InventoryItem) =>
        i.productName.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'Semua') {
      items = items.filter((i: InventoryItem) => i.status === statusFilter.toUpperCase());
    }
    items.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
    return items;
  }, [inventory, search, statusFilter]);

  if (user?.role !== 'owner' && user?.role !== 'cashier') {
    return (
      <div>
        <PageHeader title="Stok" />
        <ErrorState message="Halaman ini hanya untuk owner dan kasir." />
      </div>
    );
  }

  if (loadingBranches) {
    return (
      <div>
        <PageHeader title="Stok" />
        <LoadingState />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Stok" />

      <div className="space-y-4">
        <Section>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="px-3 py-2 border border-line rounded"
            >
              <option value="">Pilih cabang</option>
              {(branches ?? []).map((b: Branch) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk"
              className="flex-1 px-3 py-2 border border-line rounded"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-line rounded"
            >
              <option>Semua</option>
              <option>Kritis</option>
              <option>Menipis</option>
              <option>Aman</option>
            </select>
          </div>
        </Section>

        {loadingInv && branchId && <LoadingState />}

        {branchId && (
          <Section title="Daftar stok">
            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left">
                    <th className="py-2">Produk</th>
                    <th className="py-2 text-right">Stok</th>
                    <th className="py-2 text-right">Batas</th>
                    <th className="py-2 text-right">Terjual/hari</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((i: InventoryItem) => (
                    <tr key={i.productId} className="border-b border-line">
                      <td className="py-2">{i.productName}</td>
                      <td className="py-2 text-right tabular-nums">{i.stock}</td>
                      <td className="py-2 text-right tabular-nums">{i.reorderPoint}</td>
                      <td className="py-2 text-right tabular-nums">
                        {i.avgDailySales === null ? 'Data belum cukup' : i.avgDailySales.toFixed(1)}
                      </td>
                      <td className="py-2">
                        <StatusText
                          tone={
                            i.status === 'KRITIS'
                              ? 'danger'
                              : i.status === 'MENIPIS'
                              ? 'pending'
                              : 'ok'
                          }
                          label={i.status}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile list */}
            <div className="lg:hidden space-y-2">
              {filtered.map((i: InventoryItem) => (
                <div key={i.productId} className="border border-line rounded p-3">
                  <div className="font-medium">{i.productName}</div>
                  <div className="text-sm text-muted mt-1">
                    Stok {i.stock} / batas {i.reorderPoint}
                  </div>
                  <div className="text-sm text-muted">
                    Terjual/hari: {i.avgDailySales === null ? 'Data belum cukup' : i.avgDailySales.toFixed(1)}
                  </div>
                  <div className="mt-1">
                    <StatusText
                      tone={
                        i.status === 'KRITIS'
                          ? 'danger'
                          : i.status === 'MENIPIS'
                          ? 'pending'
                          : 'ok'
                      }
                      label={i.status}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {(shippingOrders ?? []).length > 0 && (
          <Section title="Pesanan dalam pengiriman">
            <div className="space-y-3">
              {(shippingOrders ?? []).map((po: PurchaseOrder) => (
                <div key={po.id} className="border border-line rounded p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{po.code}</div>
                    <div className="text-sm text-muted">
                      {po.vendorName} untuk {po.branchName}
                    </div>
                  </div>
                  <PrimaryButton
                    onClick={() => {
                      if (confirm('Konfirmasi barang diterima?')) receiveMutation.mutate(po.id);
                    }}
                    disabled={receiveMutation.isPending}
                  >
                    Barang diterima
                  </PrimaryButton>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
