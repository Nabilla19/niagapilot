'use client';

import { useState, type CSSProperties } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  getDashboard,
  getBranches,
  getInventory,
  getPendingOrders,
  getShippingOrders,
  getAgentRun,
  startAgentRun,
} from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Money } from '@/components/shared/Money';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';

const WEEKLY_REVENUE = [
  { day: 'Rab', label: '1,4', height: 54 },
  { day: 'Kam', label: '1,6', height: 62 },
  { day: 'Jum', label: '1,3', height: 50 },
  { day: 'Sab', label: '1,9', height: 73 },
  { day: 'Min', label: '2,2', height: 85 },
  { day: 'Sen', label: '2,6', height: 100 },
  { day: 'Sel', label: '1,7', height: 65 },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [agentGoal, setAgentGoal] = useState('Jaga stok semua cabang minggu ini');

  const {
    data: dashboard,
    isLoading: loadingDash,
    error: errorDash,
    refetch: refetchDash,
  } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard });

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
  });

  const { data: pendingOrders } = useQuery({
    queryKey: ['pending-orders'],
    queryFn: getPendingOrders,
  });

  const { data: shippingOrders } = useQuery({
    queryKey: ['shipping-orders'],
    queryFn: getShippingOrders,
  });

  const branchInventoryQuery = useQuery({
    queryKey: ['dashboard-branch-inventory', branches?.map((b) => b.id).join(',')],
    queryFn: async () => {
      if (!branches) return { critical: [], summary: [] };
      const all = await Promise.all(
        branches.map(async (b) => {
          const items = await getInventory(b.id);
          return { branch: b, items };
        })
      );

      const critical = all
        .flatMap(({ branch, items }) =>
          items
            .filter((i) => i.status === 'KRITIS')
            .map((i) => ({ ...i, branchName: branch.name }))
        )
        .slice(0, 5);

      const summary = all.map(({ branch, items }) => {
        const kritis = items.filter((i) => i.status === 'KRITIS').length;
        const menipis = items.filter((i) => i.status === 'MENIPIS').length;
        const aman = items.filter((i) => i.status === 'AMAN').length;
        return { branchId: branch.id, branchName: branch.name, kritis, menipis, aman };
      });

      return { critical, summary };
    },
    enabled: !!branches && branches.length > 0,
  });

  const latestPo = pendingOrders?.[0];
  const { data: latestAgentRun } = useQuery({
    queryKey: ['agent-run-latest'],
    queryFn: async () => {
      const { id } = await (await fetch('/api/agent/runs')).json();
      return id ? getAgentRun(id) : null;
    },
    refetchOnMount: 'always',
  });

  const agentMutation = useMutation({
    mutationFn: () => startAgentRun(agentGoal),
    onSuccess: (run) => {
      router.push(`/agent/${run.id}`);
    },
  });

  if (user?.role !== 'owner') {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </>
    );
  }

  if (loadingDash) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <LoadingState />
      </>
    );
  }

  if (errorDash || !dashboard) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorState message="Gagal memuat dashboard." onRetry={() => refetchDash()} />
      </>
    );
  }

  const pendingCount = pendingOrders?.length ?? dashboard.pendingCount;
  const criticalItems = branchInventoryQuery.data?.critical ?? [];
  const branchSummary = branchInventoryQuery.data?.summary ?? [];

  return (
    <>
      {/* Hero Forest Block */}
      <header className="bg-forest text-cream rounded-b-[28px] px-5 pt-2 pb-6 lg:px-10 lg:pt-7 lg:pb-8">
        <div className="max-w-[1280px] mx-auto flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="min-w-0">
            <p className="text-sm text-cream/80 mb-1 np-anim" style={{ '--d': 0 } as CSSProperties}>
              Halo, {user.name}
            </p>
            <h1
              className="font-display text-[22px] lg:text-[30px] font-bold leading-tight tracking-tight np-anim"
              style={{ '--d': 1 } as CSSProperties}
            >
              Kas yang bisa dipakai
            </h1>
            <div
              className="font-display text-[40px] sm:text-[46px] lg:text-[56px] font-bold leading-[1.1] tracking-[-0.03em] text-lime tabular-nums mt-1 np-anim"
              style={{ '--d': 2 } as CSSProperties}
            >
              <Money value={dashboard.cashAvailable} />
            </div>
          </div>

          {pendingCount > 0 && (
            <Link
              href="/approvals"
              className="flex items-center justify-between gap-3 w-full lg:w-[340px] border border-cream/30 rounded-[16px] px-3.5 py-3 text-left text-sm hover:bg-cream/10 transition-colors np-anim"
              style={{ '--d': 3 } as CSSProperties}
            >
              <span>
                <b className="text-lime font-semibold">{pendingCount} pesanan</b> menunggu persetujuan Anda
              </span>
              <span aria-hidden="true" className="text-base">
                →
              </span>
            </Link>
          )}
        </div>
      </header>

      <main className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] w-full mx-auto grid gap-5 lg:gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-4">
          <div
            className="col-span-2 lg:col-span-1 bg-surface border border-line rounded-[16px] p-3.5 lg:p-4 np-anim"
            style={{ '--d': 3 } as CSSProperties}
          >
            <span className="text-[13px] text-muted block">Omzet bulan ini</span>
            <b className="font-display text-2xl font-bold tabular-nums block mt-0.5">
              <Money value={dashboard.monthRevenue} />
            </b>
          </div>
          <div
            className="bg-surface border border-line rounded-[16px] p-3.5 lg:p-4 np-anim"
            style={{ '--d': 4 } as CSSProperties}
          >
            <span className="text-[13px] text-muted block">Stok kritis</span>
            <b className="font-display text-2xl font-bold tabular-nums block mt-0.5">
              {dashboard.criticalCount}
            </b>
          </div>
          <div
            className="bg-surface border border-line rounded-[16px] p-3.5 lg:p-4 np-anim"
            style={{ '--d': 5 } as CSSProperties}
          >
            <span className="text-[13px] text-muted block">Menunggu</span>
            <b className="font-display text-2xl font-bold tabular-nums block mt-0.5">
              {pendingCount}
            </b>
          </div>
        </div>

        {/* 2-Column Balanced Layout */}
        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr] lg:gap-6 items-stretch">
          {/* Left Column */}
          <div className="flex flex-col gap-5 lg:gap-6 min-w-0">
            {/* Omzet 7 hari */}
            <section
              className="bg-surface border border-line rounded-[20px] p-4 lg:p-5 np-anim"
              style={{ '--d': 6 } as CSSProperties}
            >
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h2 className="font-display text-[17px] font-bold">Omzet 7 hari</h2>
                <span className="text-[13px] text-muted tabular-nums">Total Rp12,7 jt</span>
              </div>
              <div className="grid grid-cols-7 gap-2 items-end h-[148px] pt-2 border-b border-line/60 pb-1">
                {WEEKLY_REVENUE.map((item, idx) => (
                  <div
                    key={item.day}
                    className="flex flex-col items-center justify-end gap-1.5 text-xs"
                  >
                    <b className="font-medium tabular-nums text-ink">{item.label}</b>
                    <i
                      className="block w-full max-w-[44px] bg-forest rounded-t-[6px] np-chart-bar"
                      style={{ height: `${item.height}px`, '--i': idx } as CSSProperties}
                    />
                    <span className="text-muted">{item.day}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Menunggu persetujuan */}
            <section className="np-anim" style={{ '--d': 7 } as CSSProperties}>
              <div className="flex items-baseline justify-between gap-2 mb-2.5">
                <h2 className="font-display text-[17px] font-bold">
                  Menunggu persetujuan
                </h2>
                <Link href="/approvals" className="text-xs text-forest font-medium hover:underline">
                  Buka semua →
                </Link>
              </div>
              <div className="bg-surface border border-line rounded-[12px] overflow-hidden">
                {!pendingOrders || pendingOrders.length === 0 ? (
                  <div className="p-4 text-sm text-muted">
                    Tidak ada pesanan menunggu persetujuan.
                  </div>
                ) : (
                  pendingOrders.map((po) => {
                    const summaryText = po.items
                      .map((it) => `${it.name} × ${it.qty}`)
                      .join(', ');
                    return (
                      <Link
                        key={po.id}
                        href={`/approvals/${po.id}`}
                        className="grid grid-cols-[1fr_auto] gap-1 items-center px-3.5 py-3 border-t border-line/70 first:border-t-0 hover:bg-lime/20 transition-colors"
                      >
                        <span className="min-w-0">
                          <b className="font-semibold text-sm text-ink">
                            {po.code}
                          </b>{' '}
                          <span className="text-sm text-ink">· {po.branchName}</span>
                          <small className="block text-xs text-muted truncate">
                            {summaryText}
                          </small>
                        </span>
                        <span className="text-right font-bold text-sm tabular-nums text-ink">
                          <Money value={po.total} />
                          <small className="block text-xs font-normal text-muted">
                            Tinjau →
                          </small>
                        </span>
                      </Link>
                    );
                  })
                )}
              </div>
            </section>

            {/* Duo: Stok kritis & Stok per cabang */}
            <div className="grid gap-5 md:grid-cols-2 lg:gap-6 flex-1">
              <section
                className="flex flex-col np-anim"
                style={{ '--d': 8 } as CSSProperties}
              >
                <div className="flex items-baseline justify-between gap-2 mb-2.5">
                  <h2 className="font-display text-[17px] font-bold">Stok kritis</h2>
                  <Link href="/inventory" className="text-xs text-forest font-medium hover:underline">
                    Lihat semua →
                  </Link>
                </div>
                <div className="bg-surface border border-line rounded-[12px] flex-1 overflow-hidden">
                  {branchInventoryQuery.isLoading ? (
                    <div className="p-4 text-sm text-muted">Memuat...</div>
                  ) : criticalItems.length === 0 ? (
                    <div className="p-4 text-sm text-muted">Tidak ada stok kritis.</div>
                  ) : (
                    criticalItems.map((item) => {
                      const pct = Math.min(
                        100,
                        Math.max(8, Math.round((item.stock / Math.max(1, item.reorderPoint)) * 100))
                      );
                      return (
                        <div
                          key={`${item.branchId}-${item.productId}`}
                          className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 px-3.5 py-3 border-t border-line/70 first:border-t-0"
                        >
                          <span>
                            <span className="text-sm font-medium text-ink block">
                              {item.productName}
                            </span>
                            <small className="text-xs text-muted block">
                              {item.branchName}, batas {item.reorderPoint}
                            </small>
                          </span>
                          <strong className="text-sm font-bold text-danger tabular-nums">
                            sisa {item.stock}
                          </strong>
                          <div className="col-span-2 h-1.5 bg-line/60 rounded-full overflow-hidden">
                            <i
                              className="block h-full bg-danger rounded-full np-bar-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              <section
                className="bg-surface border border-line rounded-[20px] p-4 lg:p-5 flex flex-col np-anim"
                style={{ '--d': 9 } as CSSProperties}
              >
                <h2 className="font-display text-[17px] font-bold mb-3">
                  Stok per cabang
                </h2>
                <div className="space-y-3.5 flex-1">
                  {branchSummary.map((b) => (
                    <div key={b.branchId}>
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-medium text-ink">{b.branchName}</span>
                        <span className="text-xs text-muted tabular-nums">
                          {b.kritis} kritis, {b.menipis} menipis
                        </span>
                      </div>
                      <div className="flex gap-0.5 h-2.5 rounded-full overflow-hidden mt-1.5 bg-line/40">
                        {b.kritis > 0 && (
                          <i className="bg-danger" style={{ flex: b.kritis }} />
                        )}
                        {b.menipis > 0 && (
                          <i className="bg-warn" style={{ flex: b.menipis }} />
                        )}
                        {b.aman > 0 && (
                          <i className="bg-forest" style={{ flex: b.aman }} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3.5 text-xs text-muted mt-4 pt-3 border-t border-line/60">
                  <span className="inline-flex items-center gap-1.5">
                    <i className="w-2.5 h-2.5 rounded-[3px] bg-danger inline-block" />
                    Kritis
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="w-2.5 h-2.5 rounded-[3px] bg-warn inline-block" />
                    Menipis
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="w-2.5 h-2.5 rounded-[3px] bg-forest inline-block" />
                    Aman
                  </span>
                </div>
              </section>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-5 lg:gap-6 min-w-0">
            {/* Minta agen */}
            <section
              className="bg-surface border border-line rounded-[20px] p-4 lg:p-5 grid gap-3 np-anim"
              style={{ '--d': 7 } as CSSProperties}
            >
              <h2 className="font-display text-[17px] font-bold">Minta agen</h2>
              <textarea
                rows={2}
                aria-label="Tujuan untuk agen"
                value={agentGoal}
                onChange={(e) => setAgentGoal(e.target.value)}
                placeholder="Jaga stok semua cabang minggu ini"
                className="w-full bg-surface border border-line rounded-[12px] px-3.5 py-3 text-sm focus:border-forest focus:shadow-[0_0_0_4px_rgba(15,61,46,0.12)] focus:outline-none transition-[border-color,box-shadow]"
              />
              <PrimaryButton
                onClick={() => agentMutation.mutate()}
                disabled={!agentGoal.trim() || agentMutation.isPending}
              >
                {agentMutation.isPending ? 'Menjalankan...' : 'Jalankan agen'}
              </PrimaryButton>
            </section>

            {/* Kerja agen terakhir */}
            <section
              className="bg-surface border border-line rounded-[20px] p-4 lg:p-5 np-anim"
              style={{ '--d': 8 } as CSSProperties}
            >
              <div className="flex items-baseline justify-between gap-2 mb-3.5">
                <h2 className="font-display text-[17px] font-bold">
                  Kerja agen terakhir
                </h2>
                {latestAgentRun && (
                  <Link href={`/agent/${latestAgentRun.id}`} className="text-[13px] text-forest font-medium hover:underline">
                    Lihat detail
                  </Link>
                )}
              </div>

              {!latestAgentRun ? (
                <p className="text-sm text-muted">Belum ada riwayat agen terbaru.</p>
              ) : (
                <ol className="space-y-3">
                  {latestAgentRun.steps.map((step, idx) => {
                    const isLast = idx === latestAgentRun.steps.length - 1;
                    return (
                      <li key={step.id} className="relative pl-9">
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="absolute left-[11px] top-6 bottom-[-10px] w-0.5 bg-line"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-0 w-6 h-6 rounded-full text-xs font-bold grid place-items-center tabular-nums ${
                            isLast
                              ? 'bg-lime text-ink'
                              : 'bg-forest text-cream'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-sm font-medium text-ink block">
                          {step.title}
                        </span>
                        <small className="text-xs text-muted block">
                          {step.outputSummary}
                        </small>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* Dalam pengiriman (mengisi ruang bawah kanan secara fungsional) */}
            <section
              className="bg-surface border border-line rounded-[20px] p-4 lg:p-5 flex-1 flex flex-col np-anim"
              style={{ '--d': 9 } as CSSProperties}
            >
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h2 className="font-display text-[17px] font-bold">
                  Dalam pengiriman
                </h2>
                <Link href="/inventory" className="text-xs text-forest font-medium hover:underline">
                  Konfirmasi terima →
                </Link>
              </div>
              {!shippingOrders || shippingOrders.length === 0 ? (
                <p className="text-sm text-muted my-auto py-3">
                  Tidak ada pesanan yang sedang dikirim.
                </p>
              ) : (
                <div className="divide-y divide-line/70">
                  {shippingOrders.map((po) => (
                    <div key={po.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink truncate">
                          {po.code} · {po.branchName}
                        </div>
                        <div className="text-xs text-muted truncate">
                          {po.vendorName} · {po.courierName}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-pending tabular-nums shrink-0">
                        Est. {po.etaDays} hari
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
