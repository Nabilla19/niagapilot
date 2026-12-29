'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getOrder, approveOrder, rejectOrder, updateOrderQty } from '@/lib/api';
import type { POItem } from '@/lib/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { StatusText } from '@/components/shared/StatusText';
import { Money } from '@/components/shared/Money';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { SecondaryButton } from '@/components/shared/SecondaryButton';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';

export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const orderId = params.id as string;

  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [editedItems, setEditedItems] = useState<POItem[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);

  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId),
  });

  const approveMutation = useMutation({
    mutationFn: () => approveOrder(orderId, order!.version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['pending-orders'] });
    },
    onError: (err: any) => {
      if (err.code === 'STALE') {
        alert('Pesanan berubah, tinjau ulang. Halaman akan dimuat ulang.');
        refetch();
      } else {
        alert(err.message || 'Gagal menyetujui pesanan');
      }
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => rejectOrder(orderId, order!.version, rejectReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['pending-orders'] });
      router.push('/approvals');
    },
    onError: (err: any) => {
      if (err.code === 'STALE') {
        alert('Pesanan berubah, tinjau ulang. Halaman akan dimuat ulang.');
        refetch();
      } else {
        alert(err.message || 'Gagal menolak pesanan');
      }
    },
  });

  const updateQtyMutation = useMutation({
    mutationFn: (items: POItem[]) => updateOrderQty(orderId, order!.version, items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      setIsEditMode(false);
    },
    onError: (err: any) => {
      if (err.code === 'STALE') {
        alert('Pesanan berubah, tinjau ulang. Halaman akan dimuat ulang.');
        refetch();
      } else {
        alert(err.message || 'Gagal mengubah jumlah');
      }
    },
  });

  if (user?.role !== 'owner') {
    return (
      <>
        <PageHeader title="Persetujuan" backHref="/approvals" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <PageHeader title="Persetujuan" backHref="/approvals" />
        <LoadingState />
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <PageHeader title="Persetujuan" backHref="/approvals" />
        <ErrorState
          message={error?.message || 'Pesanan tidak ditemukan'}
          onRetry={() => refetch()}
        />
      </>
    );
  }

  const isApprovalPending = order.status === 'MENUNGGU_PERSETUJUAN';
  const canApprove = isApprovalPending && order.total <= order.cashAvailable;

  const handleApprove = () => {
    setShowApproveDialog(false);
    approveMutation.mutate();
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      alert('Alasan penolakan wajib diisi');
      return;
    }
    rejectMutation.mutate();
  };

  const handleEditQty = () => {
    setEditedItems([...order.items]);
    setIsEditMode(true);
  };

  const handleSaveQty = () => {
    updateQtyMutation.mutate(editedItems);
  };

  const updateItemQty = (index: number, qty: number) => {
    const newItems = [...editedItems];
    newItems[index] = { ...newItems[index], qty: Math.max(1, qty) };
    setEditedItems(newItems);
  };

  const previewTotal = isEditMode
    ? editedItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0) + order.shippingCost
    : order.total;
  const previewRemainingCash = order.cashAvailable - previewTotal;

  const getStatusTone = (status: string) => {
    if (status === 'MENUNGGU_PERSETUJUAN') return 'pending';
    if (status === 'DISETUJUI' || status === 'TERKIRIM' || status === 'DITERIMA') return 'ok';
    if (status === 'DITOLAK' || status === 'GAGAL') return 'danger';
    return 'neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      MENUNGGU_PERSETUJUAN: 'Menunggu persetujuan',
      DISETUJUI: 'Disetujui',
      TERKIRIM: 'Terkirim',
      DITERIMA: 'Diterima',
      DITOLAK: 'Ditolak',
      KEDALUWARSA: 'Kedaluwarsa',
      GAGAL: 'Gagal',
    };
    return labels[status] || status;
  };

  return (
    <>
      <PageHeader
        title={order.code}
        subtitle={`${order.vendorName} untuk ${order.branchName}, tiba dalam ${order.etaDays} hari lewat ${order.courierName}`}
        backHref="/approvals"
        backLabel="Semua persetujuan"
        aside={
          <div className="lg:text-right">
            <span className="text-xs text-cream/75 block">Total pesanan</span>
            <div className="font-display text-3xl lg:text-4xl font-bold text-lime tabular-nums">
              <Money value={previewTotal} />
            </div>
          </div>
        }
      />

      <div className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] mx-auto">
        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-6 items-stretch">
          {/* Kolom kiri: Status, Rincian, Alasan Stok, Catatan */}
          <div className="flex flex-col gap-5 min-w-0">
            <div className="bg-surface border border-line rounded-[16px] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <StatusText tone={getStatusTone(order.status)} label={getStatusLabel(order.status)} />
              <Link
                href={`/agent/${order.agentRunId}`}
                className="text-sm font-semibold text-forest hover:underline"
              >
                Lihat langkah agen →
              </Link>
            </div>

            <Section title="Rincian pesanan">
              <div className="divide-y divide-line/70">
                {(isEditMode ? editedItems : order.items).map((item, index) => (
                  <div key={item.productId} className="py-3 first:pt-0">
                    <div className="flex justify-between items-start gap-4 mb-1">
                      <div className="font-medium text-sm text-ink">{item.name}</div>
                      <div className="text-right font-semibold text-sm tabular-nums text-ink">
                        <Money value={item.qty * item.unitPrice} />
                      </div>
                    </div>
                    <div className="text-xs text-muted flex items-center gap-2 tabular-nums">
                      {isEditMode ? (
                        <>
                          <input
                            type="number"
                            min="1"
                            aria-label={`Jumlah ${item.name}`}
                            value={item.qty}
                            onChange={(e) => updateItemQty(index, parseInt(e.target.value) || 1)}
                            className="w-20 bg-surface border border-line rounded-[10px] px-2.5 py-1.5 text-sm text-ink focus:border-forest focus:outline-none"
                          />
                          <span>
                            × <Money value={item.unitPrice} />
                          </span>
                        </>
                      ) : (
                        <span>
                          {item.qty} × <Money value={item.unitPrice} />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2">
                <Row label="Ongkos kirim" value={<Money value={order.shippingCost} />} />
                <Row label="Total" value={<Money value={previewTotal} />} strong />
              </div>

              {isEditMode && (
                <div className="mt-4 p-3.5 bg-cream rounded-[12px] border border-line text-sm">
                  <div className="font-semibold text-ink mb-1">Pratinjau perubahan</div>
                  <div className="text-muted tabular-nums">
                    Total baru: <Money value={previewTotal} /> · Sisa kas:{' '}
                    <Money value={previewRemainingCash} />
                    {previewRemainingCash < 0 && (
                      <span className="text-danger font-medium"> (Kas tidak cukup)</span>
                    )}
                  </div>
                </div>
              )}
            </Section>

            <Section title="Mengapa sekarang">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="bg-cream/60 rounded-[12px] p-3">
                  <div className="text-xs text-muted">Sisa stok</div>
                  <div className="font-display font-bold text-lg tabular-nums mt-0.5">
                    {order.stock} unit
                  </div>
                </div>
                <div className="bg-cream/60 rounded-[12px] p-3">
                  <div className="text-xs text-muted">Batas restok</div>
                  <div className="font-display font-bold text-lg tabular-nums mt-0.5">
                    {order.reorderPoint} unit
                  </div>
                </div>
                <div className="bg-cream/60 rounded-[12px] p-3">
                  <div className="text-xs text-muted">Terjual/hari</div>
                  <div className="font-display font-bold text-lg tabular-nums mt-0.5">
                    {order.avgDailySales.toFixed(1)}
                  </div>
                </div>
                <div className="bg-cream/60 rounded-[12px] p-3">
                  <div className="text-xs text-muted">Habis dalam</div>
                  <div className="font-display font-bold text-lg tabular-nums mt-0.5">
                    {order.daysUntilEmpty.toFixed(1)} hari
                  </div>
                </div>
              </div>
            </Section>

            <Section
              title="Catatan penyesuaian agen"
              className="flex-1 flex flex-col justify-between"
            >
              {order.adjustmentNote || order.deferredItems.length > 0 ? (
                <div className="space-y-3">
                  {order.adjustmentNote && (
                    <p className="text-sm text-muted leading-relaxed">{order.adjustmentNote}</p>
                  )}
                  {order.deferredItems.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-ink mb-1">Item yang ditunda:</div>
                      <ul className="text-sm text-muted list-disc list-inside space-y-0.5">
                        {order.deferredItems.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Tidak ada penyesuaian khusus atau item yang ditunda pada pesanan ini.
                </p>
              )}
            </Section>
          </div>

          {/* Kolom kanan: Kas & Aksi + Perbandingan Supplier + Perbandingan Kurir */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section title="Ringkasan kas & keputusan">
              <div className="mb-4">
                <Row label="Kas tersedia" value={<Money value={order.cashAvailable} />} />
                <Row
                  label="Sisa setelah pembelian"
                  value={<Money value={previewRemainingCash} />}
                  strong
                />
                {previewRemainingCash < 0 && (
                  <div className="text-xs text-danger font-medium mt-2">
                    Kas tidak mencukupi untuk pesanan ini.
                  </div>
                )}
              </div>

              {isApprovalPending && !isEditMode && (
                <div className="space-y-2.5">
                  <PrimaryButton
                    onClick={() => setShowApproveDialog(true)}
                    disabled={!canApprove || approveMutation.isPending}
                  >
                    {approveMutation.isPending ? 'Menyetujui...' : 'Setujui pesanan'}
                  </PrimaryButton>
                  <div className="grid grid-cols-2 gap-2">
                    <SecondaryButton onClick={handleEditQty}>Ubah jumlah</SecondaryButton>
                    <SecondaryButton
                      onClick={() => setShowRejectDialog(true)}
                      disabled={rejectMutation.isPending}
                    >
                      Tolak
                    </SecondaryButton>
                  </div>
                </div>
              )}

              {isEditMode && (
                <div className="space-y-2.5">
                  <PrimaryButton
                    onClick={handleSaveQty}
                    disabled={updateQtyMutation.isPending}
                  >
                    {updateQtyMutation.isPending ? 'Menyimpan...' : 'Simpan perubahan'}
                  </PrimaryButton>
                  <SecondaryButton onClick={() => setIsEditMode(false)}>
                    Batal
                  </SecondaryButton>
                </div>
              )}

              {!isApprovalPending && (
                <div className="text-sm text-muted text-center py-2">
                  {order.status === 'KEDALUWARSA' && 'Pesanan ini sudah kedaluwarsa.'}
                  {order.status === 'GAGAL' && 'Pesanan ini gagal diproses.'}
                  {order.status === 'DITOLAK' && `Ditolak: ${order.rejectReason}`}
                  {(order.status === 'DISETUJUI' ||
                    order.status === 'TERKIRIM' ||
                    order.status === 'DITERIMA') &&
                    'Pesanan ini sudah disetujui.'}
                </div>
              )}
            </Section>

            <Section title="Perbandingan supplier">
              <div className="space-y-2">
                {order.supplierOptions.map((supplier, index) => (
                  <div
                    key={index}
                    className={`p-3 border rounded-[12px] ${
                      supplier.selected
                        ? 'border-forest bg-lime/15'
                        : 'border-line bg-surface'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <div className={`text-sm ${supplier.selected ? 'font-bold text-ink' : 'text-ink'}`}>
                          {supplier.vendorName}
                          {supplier.selected && ' (dipilih)'}
                        </div>
                        {supplier.rejectReason && (
                          <div className="text-xs text-muted mt-0.5">{supplier.rejectReason}</div>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs text-muted">{supplier.etaDays} hari</div>
                        <div className={`text-sm tabular-nums ${supplier.selected ? 'font-bold' : ''}`}>
                          <Money value={supplier.total} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {isEditMode && (
                  <div className="text-xs text-muted italic">
                    Perlu dihitung ulang setelah perubahan jumlah
                  </div>
                )}
              </div>
            </Section>

            <Section title="Perbandingan kurir" className="flex-1">
              <div className="space-y-2">
                {order.courierOptions.map((courier, index) => (
                  <div
                    key={index}
                    className={`p-3 border rounded-[12px] ${
                      courier.selected
                        ? 'border-forest bg-lime/15'
                        : 'border-line bg-surface'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <div className={`text-sm ${courier.selected ? 'font-bold text-ink' : 'text-ink'}`}>
                          {courier.courierName}
                          {courier.selected && ' (dipilih)'}
                        </div>
                        {courier.rejectReason && (
                          <div className="text-xs text-muted mt-0.5">{courier.rejectReason}</div>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs text-muted">{courier.etaDays} hari</div>
                        <div className={`text-sm tabular-nums ${courier.selected ? 'font-bold' : ''}`}>
                          <Money value={courier.cost} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showApproveDialog}
        title="Setujui pesanan?"
        message={
          <div className="space-y-2">
            <p>
              <strong>{order.vendorName}</strong> lewat <strong>{order.courierName}</strong>
            </p>
            <p className="tabular-nums">
              Total: <Money value={order.total} />
            </p>
            <p className="text-xs text-muted">
              Pesanan tidak bisa dibatalkan setelah disetujui.
            </p>
          </div>
        }
        confirmLabel="Setujui"
        onConfirm={handleApprove}
        onCancel={() => setShowApproveDialog(false)}
      />

      <ConfirmDialog
        isOpen={showRejectDialog}
        title="Tolak pesanan?"
        message={
          <div>
            <label htmlFor="reject-reason" className="block text-sm font-medium text-ink mb-2">
              Alasan penolakan (wajib):
            </label>
            <textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full bg-surface border border-line rounded-[12px] px-3 py-2.5 text-sm min-h-[84px] focus:border-forest focus:outline-none"
              placeholder="Contoh: Harga terlalu tinggi, stok sudah cukup"
            />
          </div>
        }
        confirmLabel="Tolak pesanan"
        cancelLabel="Batal"
        tone="danger"
        onConfirm={handleReject}
        onCancel={() => {
          setShowRejectDialog(false);
          setRejectReason('');
        }}
      />
    </>
  );
}
