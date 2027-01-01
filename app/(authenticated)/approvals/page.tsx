'use client';

import { ActiveOrders } from '@/components/ActiveOrders';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { getPendingOrders, getShippingOrders, getReceivedOrders, getDashboard } from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { LoadingState } from '@/components/shared/LoadingState';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Money } from '@/components/shared/Money';
import { StatusText } from '@/components/shared/StatusText';
import { useAuth } from '@/lib/auth';

export default function ApprovalsPage() {
  const { user } = useAuth();

  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['pending-orders'],
    queryFn: getPendingOrders,
  });

  const { data: shippingOrders } = useQuery({
    queryKey: ['shipping-orders'],
    queryFn: getShippingOrders,
    enabled: user?.role === 'owner',
  });

  const {
    data: receivedOrders,
    isLoading: isLoadingReceived,
    error: receivedError,
    refetch: refetchReceived,
  } = useQuery({
    queryKey: ['received-orders'],
    queryFn: getReceivedOrders,
    enabled: user?.role === 'owner',
  });

  const { data: dashboard } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
    enabled: user?.role === 'owner',
  });

  if (user?.role !== 'owner') {
    return (
      <>
        <PageHeader title="Persetujuan" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <PageHeader title="Persetujuan" subtitle="Tinjau pesanan restok dari agen" />
        <LoadingState />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Persetujuan" subtitle="Tinjau pesanan restok dari agen" />
        <ErrorState message="Gagal memuat pesanan." onRetry={() => refetch()} />
      </>
    );
  }

  const totalPendingValue = (orders ?? []).reduce((sum, o) => sum + o.total, 0);
  const totalReceivedValue = (receivedOrders ?? []).reduce((sum, o) => sum + o.total, 0);

  return (
    <>
      <PageHeader
        title="Persetujuan"
        subtitle="Tinjau draf pesanan restok sebelum dikirim ke supplier"
        aside={
          <div className="lg:text-right">
            <span className="text-xs text-cream/75 block">Total nilai menunggu</span>
            <div className="font-display text-3xl lg:text-4xl font-bold text-lime tabular-nums">
              <Money value={totalPendingValue} />
            </div>
          </div>
        }
      />

      <ActiveOrders />
      <div className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] mx-auto">
        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr] lg:gap-6 items-stretch">
          {/* Kolom kiri: daftar persetujuan */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section
              title="Menunggu keputusan Anda"
              meta={`${orders?.length ?? 0} pesanan`}
              className="flex-1 flex flex-col"
            >
              {!orders || orders.length === 0 ? (
                <div className="my-auto">
                  <EmptyState message="Tidak ada pesanan yang menunggu persetujuan." />
                </div>
              ) : (
                <div className="border border-line rounded-[12px] overflow-hidden divide-y divide-line/70">
                  {orders.map((order) => {
                    const cashOk = order.total <= order.cashAvailable;
                    return (
                      <Link
                        key={order.id}
                        href={`/approvals/${order.id}`}
                        className="block p-4 hover:bg-lime/20 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4 mb-2.5">
                          <div className="min-w-0">
                            <div className="font-display font-bold text-base text-ink">
                              {order.code} · {order.branchName}
                            </div>
                            <div className="text-sm text-muted mt-0.5">
                              {order.vendorName} · {order.courierName} (est. {order.etaDays} hari)
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-display font-bold text-lg tabular-nums text-ink">
                              <Money value={order.total} />
                            </div>
                            <div className="text-xs text-forest font-semibold mt-0.5">
                              Tinjau detail →
                            </div>
                          </div>
                        </div>

                        <div className="bg-cream/60 rounded-[8px] px-3 py-2 mb-2.5 space-y-1">
                          {order.items.map((it) => (
                            <div
                              key={it.productId}
                              className="flex justify-between text-xs text-ink tabular-nums"
                            >
                              <span>
                                {it.name} × {it.qty}
                              </span>
                              <span className="text-muted">
                                <Money value={it.qty * it.unitPrice} />
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusText tone="pending" label="Menunggu persetujuan" />
                          <span
                            className={`text-xs font-medium ${
                              cashOk ? 'text-ok' : 'text-danger'
                            }`}
                          >
                            {cashOk ? 'Kas mencukupi' : 'Kas tidak mencukupi'}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Section>
          </div>

          {/* Kolom kanan: ringkasan kas & pengiriman */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section title="Ringkasan antrean" className="np-anim">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-cream/60 rounded-[12px] p-3">
                  <span className="text-xs text-muted block">Menunggu</span>
                  <b className="font-display text-2xl font-bold tabular-nums">
                    {orders?.length ?? 0} PO
                  </b>
                </div>
                <div className="bg-cream/60 rounded-[12px] p-3">
                  <span className="text-xs text-muted block">Kas tersedia</span>
                  <b className="font-display text-lg font-bold tabular-nums">
                    <Money value={dashboard?.cashAvailable ?? 0} />
                  </b>
                </div>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Setiap pesanan restok yang dibuat agen ditahan di gerbang ini sampai Anda menyetujui jumlah, supplier, kurir, dan kecukupan kas.
              </p>
            </Section>

            <Section
              title="Sedang dikirim"
              meta={`${shippingOrders?.length ?? 0} PO`}
              className="flex-1 flex flex-col"
            >
              {!shippingOrders || shippingOrders.length === 0 ? (
                <p className="text-sm text-muted my-auto py-4">
                  Belum ada pesanan dalam pengiriman.
                </p>
              ) : (
                <div className="divide-y divide-line/70">
                  {shippingOrders.map((po) => (
                    <div
                      key={po.id}
                      className="py-3 first:pt-0 last:pb-0 flex justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink">
                          {po.code} · {po.branchName}
                        </div>
                        <div className="text-xs text-muted truncate">
                          {po.vendorName} · {po.courierName}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-semibold tabular-nums">
                          <Money value={po.total} />
                        </div>
                        <Link href="/inventory" className="text-xs text-forest font-medium hover:underline">
                          Terima di Stok →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        </div>

        <Section
          title="Riwayat pesanan diterima"
          meta={
            receivedOrders && receivedOrders.length > 0 ? (
              <span className="tabular-nums">
                {receivedOrders.length} pesanan · <Money value={totalReceivedValue} />
              </span>
            ) : (
              '0 pesanan'
            )
          }
          className="mt-5 lg:mt-6"
        >
          {isLoadingReceived ? (
            <LoadingState />
          ) : receivedError ? (
            <ErrorState
              message="Gagal memuat riwayat pesanan diterima."
              onRetry={() => refetchReceived()}
            />
          ) : !receivedOrders || receivedOrders.length === 0 ? (
            <EmptyState message="Belum ada pesanan yang diterima." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {receivedOrders.map((po) => (
                <Link
                  key={po.id}
                  href={`/approvals/${po.id}`}
                  className="block border border-line rounded-[12px] p-4 bg-surface hover:bg-lime/20 transition-colors min-w-0"
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-ink truncate">
                        {po.code} · {po.branchName}
                      </div>
                      <div className="text-sm text-muted mt-0.5 truncate">
                        {po.vendorName} · {po.courierName}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display font-bold text-lg tabular-nums text-ink">
                        <Money value={po.total} />
                      </div>
                      <div className="text-xs text-forest font-semibold mt-0.5">
                        Lihat detail →
                      </div>
                    </div>
                  </div>

                  <div className="bg-cream/60 rounded-[8px] px-3 py-2 mb-2.5 space-y-1">
                    {po.items.map((it) => (
                      <div
                        key={it.productId}
                        className="flex justify-between gap-3 text-xs text-ink tabular-nums"
                      >
                        <span className="truncate">
                          {it.name} × {it.qty}
                        </span>
                        <span className="text-muted shrink-0">
                          <Money value={it.qty * it.unitPrice} />
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between gap-3 text-xs text-muted pt-1 mt-1 border-t border-line/60 tabular-nums">
                      <span>Ongkos kirim</span>
                      <span>
                        <Money value={po.shippingCost} />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusText tone="ok" label="Diterima" />
                    <span className="text-xs text-muted tabular-nums">
                      {po.items.reduce((sum, it) => sum + it.qty, 0)} unit diterima
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Section>
      </div>
    </>
  );
}
