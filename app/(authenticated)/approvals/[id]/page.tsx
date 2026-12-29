'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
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
import Link from 'next/link';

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
    onError: (error: any) => {
      if (error.code === 'STALE') {
        alert('Pesanan berubah, tinjau ulang. Halaman akan dimuat ulang.');
        refetch();
      } else {
        alert(error.message || 'Gagal menyetujui pesanan');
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
    onError: (error: any) => {
      if (error.code === 'STALE') {
        alert('Pesanan berubah, tinjau ulang. Halaman akan dimuat ulang.');
        refetch();
      } else {
        alert(error.message || 'Gagal menolak pesanan');
      }
    },
  });

  const updateQtyMutation = useMutation({
    mutationFn: (items: POItem[]) => updateOrderQty(orderId, order!.version, items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      setIsEditMode(false);
    },
    onError: (error: any) => {
      if (error.code === 'STALE') {
        alert('Pesanan berubah, tinjau ulang. Halaman akan dimuat ulang.');
        refetch();
      } else {
        alert(error.message || 'Gagal mengubah jumlah');
      }
    },
  });

  // Pembatasan akses: hanya owner
  if (user?.role !== 'owner') {
    return (
      <div>
        <PageHeader title="Persetujuan" backHref="/approvals" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Persetujuan" backHref="/approvals" />
        <LoadingState />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div>
        <PageHeader title="Persetujuan" backHref="/approvals" />
        <ErrorState
          message={error?.message || 'Pesanan tidak ditemukan'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const isApprovalPending = order.status === 'MENUNGGU_PERSETUJUAN';
  const canApprove = isApprovalPending && order.total <= order.cashAvailable;
  const remainingCash = order.cashAvailable - order.total;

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
    <div>
      <PageHeader title="Persetujuan" backHref="/approvals" meta={order.code} />

      <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8">
        {/* Kolom kiri: detail lengkap */}
        <div className="space-y-6">
          {/* 2. Status dan ringkasan */}
          <div>
            <StatusText tone={getStatusTone(order.status)} label={getStatusLabel(order.status)} />
            <div className="text-3xl font-semibold mt-3 mb-2 tabular-nums">
              <Money value={previewTotal} />
            </div>
            <p className="text-sm text-muted">
              {order.vendorName} untuk {order.branchName}, tiba dalam {order.etaDays} hari lewat {order.courierName}
            </p>
          </div>

          {/* 3. Catatan penyesuaian agen */}
          {(order.adjustmentNote || order.deferredItems.length > 0) && (
            <Section>
              {order.adjustmentNote && (
                <div className="mb-3">
                  <div className="text-sm font-medium mb-1">Catatan penyesuaian:</div>
                  <div className="text-sm text-muted">{order.adjustmentNote}</div>
                </div>
              )}
              {order.deferredItems.length > 0 && (
                <div>
                  <div className="text-sm font-medium mb-1">Item yang ditunda:</div>
                  <ul className="text-sm text-muted list-disc list-inside">
                    {order.deferredItems.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Section>
          )}

          {/* 4. Rincian */}
          <Section title="Rincian">
            <div className="space-y-2">
              {(isEditMode ? editedItems : order.items).map((item, index) => (
                <div key={item.productId} className="py-2 border-t border-line first:border-t-0">
                  <div className="flex justify-between items-start gap-4 mb-1">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-right tabular-nums">
                      <Money value={item.qty * item.unitPrice} />
                    </div>
                  </div>
                  <div className="text-sm text-muted flex items-center gap-2">
                    {isEditMode ? (
                      <>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateItemQty(index, parseInt(e.target.value) || 1)}
                          className="w-16 px-2 py-1 border border-line rounded"
                        />
                        <span>× <Money value={item.unitPrice} /></span>
                      </>
                    ) : (
                      <span>
                        {item.qty} × <Money value={item.unitPrice} />
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <Row label="Ongkos kirim" value={<Money value={order.shippingCost} />} />
              <Row label="Total" value={<Money value={previewTotal} />} strong />
            </div>
            {isEditMode && (
              <div className="mt-4 p-3 bg-line/30 rounded text-sm">
                <div className="font-medium mb-1">Pratinjau perubahan:</div>
                <div className="text-muted">
                  Total baru: <Money value={previewTotal} />
                  <br />
                  Sisa kas: <Money value={previewRemainingCash} />
                  {previewRemainingCash < 0 && (
                    <span className="text-danger"> (Kas tidak cukup)</span>
                  )}
                </div>
              </div>
            )}
          </Section>

          {/* 5. Mengapa sekarang */}
          <Section title="Mengapa sekarang">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted">Sisa stok</div>
                <div className="font-semibold">{order.stock} unit</div>
              </div>
              <div>
                <div className="text-muted">Batas restok</div>
                <div className="font-semibold">{order.reorderPoint} unit</div>
              </div>
              <div>
                <div className="text-muted">Terjual/hari</div>
                <div className="font-semibold tabular-nums">{order.avgDailySales.toFixed(1)} unit</div>
              </div>
              <div>
                <div className="text-muted">Habis dalam</div>
                <div className="font-semibold tabular-nums">{order.daysUntilEmpty.toFixed(1)} hari</div>
              </div>
            </div>
          </Section>

          {/* 6. Perbandingan supplier */}
          <Section title="Perbandingan supplier">
            <div className="space-y-2">
              {order.supplierOptions.map((supplier, index) => (
                <div
                  key={index}
                  className={`p-3 border border-line rounded ${
                    supplier.selected ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className={supplier.selected ? 'font-semibold' : ''}>
                        {supplier.vendorName}
                        {supplier.selected && ' (dipilih)'}
                      </div>
                      {supplier.rejectReason && (
                        <div className="text-xs text-muted mt-1">{supplier.rejectReason}</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted">{supplier.etaDays} hari</div>
                      <div className={`tabular-nums ${supplier.selected ? 'font-semibold' : ''}`}>
                        <Money value={supplier.total} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isEditMode && (
                <div className="text-xs text-muted italic">Perlu dihitung ulang setelah perubahan jumlah</div>
              )}
            </div>
          </Section>

          <Section title="Perbandingan kurir">
            <div className="space-y-2">
              {order.courierOptions.map((courier, index) => (
                <div
                  key={index}
                  className={`p-3 border border-line rounded ${
                    courier.selected ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className={courier.selected ? 'font-semibold' : ''}>
                        {courier.courierName}
                        {courier.selected && ' (dipilih)'}
                      </div>
                      {courier.rejectReason && (
                        <div className="text-xs text-muted mt-1">{courier.rejectReason}</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted">{courier.etaDays} hari</div>
                      <div className={`tabular-nums ${courier.selected ? 'font-semibold' : ''}`}>
                        <Money value={courier.cost} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* 8. Tautan agen */}
          <div>
            <Link
              href={`/agent/${order.agentRunId}`}
              className="text-sm text-primary hover:underline"
            >
              Lihat langkah agen →
            </Link>
          </div>
        </div>

        {/* Kolom kanan: panel sticky dengan kas dan tombol */}
        <div className="mt-6 lg:mt-0">
          <div className="lg:sticky lg:top-8 border border-line rounded-md p-4 space-y-4">
            {/* 7. Kas tersedia */}
            <div>
              <Row label="Kas tersedia" value={<Money value={order.cashAvailable} />} />
              <Row
                label="Sisa setelah pembelian"
                value={<Money value={previewRemainingCash} />}
                strong
              />
              {previewRemainingCash < 0 && (
                <div className="text-xs text-danger mt-2">
                  Kas tidak mencukupi untuk pesanan ini
                </div>
              )}
            </div>

            {/* 9. Tombol aksi */}
            {isApprovalPending && !isEditMode && (
              <div className="space-y-2">
                <PrimaryButton
                  onClick={() => setShowApproveDialog(true)}
                  disabled={!canApprove || approveMutation.isPending}
                >
                  {approveMutation.isPending ? 'Menyetujui...' : 'Setujui pesanan'}
                </PrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                  <SecondaryButton onClick={handleEditQty}>
                    Ubah jumlah
                  </SecondaryButton>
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
              <div className="space-y-2">
                <PrimaryButton
                  onClick={handleSaveQty}
                  disabled={updateQtyMutation.isPending}
                >
                  {updateQtyMutation.isPending ? 'Menyimpan...' : 'Simpan perubahan'}
                </PrimaryButton>
                <SecondaryButton
                  onClick={() => {
                    setIsEditMode(false);
                  }}
                >
                  Batal
                </SecondaryButton>
              </div>
            )}

            {!isApprovalPending && (
              <div className="text-sm text-muted text-center">
                {order.status === 'KEDALUWARSA' && 'Pesanan ini sudah kedaluwarsa'}
                {order.status === 'GAGAL' && 'Pesanan ini gagal diproses'}
                {order.status === 'DITOLAK' && `Ditolak: ${order.rejectReason}`}
                {(order.status === 'DISETUJUI' || order.status === 'TERKIRIM' || order.status === 'DITERIMA') &&
                  'Pesanan ini sudah disetujui'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dialog konfirmasi persetujuan */}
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
              Pesanan tidak bisa dibatalkan setelah disetujui
            </p>
          </div>
        }
        confirmLabel="Setujui"
        onConfirm={handleApprove}
        onCancel={() => setShowApproveDialog(false)}
      />

      {/* Dialog tolak pesanan */}
      <ConfirmDialog
        isOpen={showRejectDialog}
        title="Tolak pesanan?"
        message={
          <div>
            <label htmlFor="reject-reason" className="block text-sm mb-2">
              Alasan penolakan (wajib):
            </label>
            <textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded text-sm min-h-[80px]"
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
    </div>
  );
}


