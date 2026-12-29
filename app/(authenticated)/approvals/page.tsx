'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { getPendingOrders } from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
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

  // Pembatasan akses: hanya owner
  if (user?.role !== 'owner') {
    return (
      <div>
        <PageHeader title="Persetujuan" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Persetujuan" />
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="Persetujuan" />
        <ErrorState
          message="Gagal memuat pesanan."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div>
        <PageHeader title="Persetujuan" />
        <EmptyState message="Tidak ada pesanan yang menunggu" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Persetujuan" />
      
      <div className="space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/approvals/${order.id}`}
            className="block border border-line rounded-md p-4 hover:bg-line/50 transition-colors"
          >
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <div className="font-semibold mb-1">{order.code}</div>
                <div className="text-sm text-muted">
                  {order.vendorName} untuk {order.branchName}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold tabular-nums">
                  <Money value={order.total} />
                </div>
              </div>
            </div>
            <StatusText tone="pending" label="Menunggu persetujuan" />
          </Link>
        ))}
      </div>
    </div>
  );
}

