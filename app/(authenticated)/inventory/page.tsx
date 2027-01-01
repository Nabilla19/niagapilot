'use client';

import { StockActions } from '@/components/StockActions';

import { useState, useMemo, useEffect, type CSSProperties } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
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

  const {
    data: branches,
    isLoading: loadingBranches,
    error: errorBranches,
    refetch: refetchBranches,
  } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
  });

  useEffect(() => {
    if (!branchId && branches && branches.length > 0) {
      setBranchId(branches[0].id);
    }
  }, [branchId, branches]);

  const {
    data: inventory,
    isLoading: loadingInv,
    error: errorInv,
    refetch: refetchInv,
  } = useQuery({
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

  const counts = useMemo(() => {
    const list = inventory ?? [];
    return {
      total: list.length,
      kritis: list.filter((i) => i.status === 'KRITIS').length,
      menipis: list.filter((i) => i.status === 'MENIPIS').length,
      aman: list.filter((i) => i.status === 'AMAN').length,
    };
  }, [inventory]);

  if (user?.role !== 'owner' && user?.role !== 'cashier') {
    return (
      <>
        <PageHeader title="Stok" />
        <ErrorState message="Halaman ini hanya untuk owner dan kasir." />
      </>
    );
  }

  if (loadingBranches) {
    return (
      <>
        <PageHeader title="Stok" subtitle="Pantau ketersediaan & penerimaan barang" />
        <LoadingState />
      </>
    );
  }

  if (errorBranches) {
    return (
      <>
        <PageHeader title="Stok" subtitle="Pantau ketersediaan & penerimaan barang" />
        <ErrorState message="Gagal memuat daftar cabang." onRetry={() => refetchBranches()} />
      </>
    );
  }

  const activeBranchName =
    branches?.find((b) => b.id === branchId)?.name ?? 'Pilih cabang';

  return (
    <>
      <PageHeader
        title="Stok"
        subtitle={`Pantau ketersediaan & penerimaan barang · ${activeBranchName}`}
        aside={
          <div className="flex gap-5 text-sm">
            <div>
              <span className="text-xs text-cream/75 block">Kritis</span>
              <b className="font-display text-2xl font-bold text-lime tabular-nums">
                {counts.kritis}
              </b>
            </div>
            <div>
              <span className="text-xs text-cream/75 block">Menipis</span>
              <b className="font-display text-2xl font-bold text-cream tabular-nums">
                {counts.menipis}
              </b>
            </div>
            <div>
              <span className="text-xs text-cream/75 block">Aman</span>
              <b className="font-display text-2xl font-bold text-cream tabular-nums">
                {counts.aman}
              </b>
            </div>
          </div>
        }
      />

      <StockActions />
      <div className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] mx-auto grid gap-5 lg:gap-6">
        {/* Cabang & Filter */}
        <Section title="Cabang & filter">
          <div className="flex flex-wrap gap-2 mb-3.5">
            {(branches ?? []).map((b: Branch) => {
              const selected = b.id === branchId;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBranchId(b.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold min-h-[44px] transition-all duration-200 ${
                    selected
                      ? 'bg-forest text-cream shadow-sm'
                      : 'bg-cream text-ink border border-line hover:bg-line/50'
                  }`}
                >
                  {b.name}
                </button>
              );
            })}
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk..."
              aria-label="Cari produk"
              className="w-full bg-surface border border-line rounded-[12px] px-3.5 py-3 text-sm focus:border-forest focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status stok"
              className="w-full bg-surface border border-line rounded-[12px] px-3.5 py-3 text-sm focus:border-forest focus:outline-none min-h-[44px]"
            >
              <option>Semua</option>
              <option>Kritis</option>
              <option>Menipis</option>
              <option>Aman</option>
            </select>
          </div>
        </Section>

        {/* 2-Kolom Seimbang */}
        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr] lg:gap-6 items-stretch">
          {/* Kolom kiri: Daftar stok */}
          <div className="flex flex-col min-w-0">
            {loadingInv && branchId ? (
              <LoadingState />
            ) : errorInv && branchId ? (
              <ErrorState message="Gagal memuat data stok." onRetry={() => refetchInv()} />
            ) : (
              <Section
                title={`Daftar stok · ${activeBranchName}`}
                meta={`${filtered.length} dari ${counts.total} produk`}
                className="flex-1 flex flex-col"
              >
                {filtered.length === 0 ? (
                  <p className="text-sm text-muted py-8 text-center">
                    Tidak ada produk yang sesuai filter.
                  </p>
                ) : (
                  <>
                    <div className="hidden lg:block overflow-x-auto border border-line rounded-[12px]">
                      <table className="w-full text-sm">
                        <thead className="bg-cream/60">
                          <tr className="border-b border-line text-left text-xs text-muted uppercase tracking-wide">
                            <th className="py-2.5 px-3.5 font-semibold">Produk</th>
                            <th className="py-2.5 px-3.5 text-right font-semibold">Stok</th>
                            <th className="py-2.5 px-3.5 text-right font-semibold">Batas</th>
                            <th className="py-2.5 px-3.5 text-right font-semibold">Terjual/hari</th>
                            <th className="py-2.5 px-3.5 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line/70">
                          {filtered.map((i: InventoryItem) => (
                            <tr key={i.productId} className="hover:bg-cream/40 transition-colors">
                              <td className="py-3 px-3.5 font-medium text-ink">{i.productName}</td>
                              <td className="py-3 px-3.5 text-right tabular-nums font-semibold">
                                {i.stock}
                              </td>
                              <td className="py-3 px-3.5 text-right tabular-nums text-muted">
                                {i.reorderPoint}
                              </td>
                              <td className="py-3 px-3.5 text-right tabular-nums text-muted">
                                {i.avgDailySales === null ? 'Data belum cukup' : i.avgDailySales.toFixed(1)}
                              </td>
                              <td className="py-3 px-3.5">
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

                    <div className="lg:hidden border border-line rounded-[12px] divide-y divide-line/70">
                      {filtered.map((i: InventoryItem) => (
                        <div key={i.productId} className="p-3.5 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-medium text-sm text-ink">{i.productName}</div>
                            <div className="text-xs text-muted mt-0.5 tabular-nums">
                              Stok {i.stock} / batas {i.reorderPoint} ·{' '}
                              {i.avgDailySales === null
                                ? 'Data belum cukup'
                                : `${i.avgDailySales.toFixed(1)}/hari`}
                            </div>
                          </div>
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
                      ))}
                    </div>
                  </>
                )}
              </Section>
            )}
          </div>

          {/* Kolom kanan: Penerimaan barang & ringkasan status */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section
              title="Pesanan dalam pengiriman"
              meta={`${shippingOrders?.length ?? 0} PO`}
              className="np-anim"
            >
              {!shippingOrders || shippingOrders.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted bg-cream/40 rounded-[12px] border border-dashed border-line">
                  Tidak ada pesanan yang sedang dikirim ke cabang.
                </div>
              ) : (
                <div className="border border-line rounded-[12px] divide-y divide-line/70">
                  {shippingOrders.map((po: PurchaseOrder) => (
                    <div key={po.id} className="p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-sm text-ink">
                            {po.code} · {po.branchName}
                          </div>
                          <div className="text-xs text-muted">
                            {po.vendorName} · {po.courierName}
                          </div>
                        </div>
                        <span className="text-xs font-medium text-pending tabular-nums">
                          Est. {po.etaDays} hari
                        </span>
                      </div>
                      <PrimaryButton
                        onClick={() => {
                          if (confirm('Konfirmasi barang diterima?')) receiveMutation.mutate(po.id);
                        }}
                        disabled={receiveMutation.isPending}
                      >
                        {receiveMutation.isPending ? 'Memproses...' : 'Barang diterima'}
                      </PrimaryButton>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section
              title="Ringkasan kesehatan stok"
              className="flex-1 flex flex-col justify-between np-anim"
              style={{ '--d': 1 } as CSSProperties}
            >
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Total SKU dipantau</span>
                  <b className="tabular-nums">{counts.total}</b>
                </div>
                <div className="flex h-3 rounded-full overflow-hidden gap-0.5 bg-line/40">
                  {counts.kritis > 0 && <i className="bg-danger" style={{ flex: counts.kritis }} />}
                  {counts.menipis > 0 && <i className="bg-warn" style={{ flex: counts.menipis }} />}
                  {counts.aman > 0 && <i className="bg-forest" style={{ flex: counts.aman }} />}
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  Produk berstatus <strong>KRITIS</strong> atau <strong>MENIPIS</strong> diprioritaskan oleh agen saat menyusun draf pesanan restok.
                </p>
              </div>
              {user?.role === 'owner' && (
                <Link
                  href="/dashboard"
                  className="mt-4 inline-flex items-center justify-center w-full py-2.5 px-4 rounded-full border border-line bg-cream text-sm font-semibold text-ink hover:bg-line/50 transition-colors"
                >
                  Jalankan agen restok di Dashboard →
                </Link>
              )}
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}
