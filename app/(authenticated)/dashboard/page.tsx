'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  getDashboard,
  getBranches,
  getInventory,
  getPendingOrders,
  startAgentRun,
} from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { Money } from '@/components/shared/Money';
import { StatusText } from '@/components/shared/StatusText';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [agentGoal, setAgentGoal] = useState('');

  const {
    data: dashboard,
    isLoading: loadingDash,
    error: errorDash,
    refetch: refetchDash,
  } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard });

  const { data: branches } = useQuery({ queryKey: ['branches'], queryFn: getBranches });

  const { data: pendingOrders } = useQuery({
    queryKey: ['pending-orders'],
    queryFn: getPendingOrders,
  });

  const inventoryQueries = useQuery({
    queryKey: ['critical-stock'],
    queryFn: async () => {
      if (!branches) return [];
      const results = await Promise.all(
        branches.map(async (b) => {
          const items = await getInventory(b.id);
          return items
            .filter((i) => i.status === 'KRITIS')
            .map((i) => ({ ...i, branchName: b.name }));
        })
      );
      return results.flat().slice(0, 5);
    },
    enabled: !!branches,
  });

  const agentMutation = useMutation({
    mutationFn: () => startAgentRun(agentGoal),
    onSuccess: (run) => {
      router.push(`/agent/${run.id}`);
    },
  });

  if (user?.role !== 'owner') {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </div>
    );
  }

  if (loadingDash) {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <LoadingState />
      </div>
    );
  }

  if (errorDash || !dashboard) {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <ErrorState message="Gagal memuat dashboard." onRetry={() => refetchDash()} />
      </div>
    );
  }

  const pendingCount = pendingOrders?.length ?? dashboard.pendingCount;

  return (
    <div>
      <PageHeader title="Dashboard" />

      {pendingCount > 0 && (
        <Link
          href="/approvals"
          className="block border border-line rounded-md p-4 mb-6 hover:bg-line/50"
        >
          <div className="font-medium">
            {pendingCount} pesanan menunggu persetujuan
          </div>
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Section>
          <div className="text-sm text-muted">Omzet bulan ini</div>
          <div className="text-xl font-semibold tabular-nums mt-1">
            <Money value={dashboard.monthRevenue} />
          </div>
        </Section>
        <Section>
          <div className="text-sm text-muted">Kas tersedia</div>
          <div className="text-xl font-semibold tabular-nums mt-1">
            <Money value={dashboard.cashAvailable} />
          </div>
        </Section>
        <Section>
          <div className="text-sm text-muted">Stok kritis</div>
          <div className="text-xl font-semibold tabular-nums mt-1">
            {dashboard.criticalCount}
          </div>
        </Section>
        <Section>
          <div className="text-sm text-muted">Menunggu</div>
          <div className="text-xl font-semibold tabular-nums mt-1">
            {dashboard.pendingCount}
          </div>
        </Section>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
        <Section title="Stok kritis">
          {inventoryQueries.isLoading && <LoadingState />}
          {!inventoryQueries.isLoading && (inventoryQueries.data?.length ?? 0) === 0 && (
            <div className="text-sm text-muted">Tidak ada stok kritis.</div>
          )}
          <div className="space-y-2">
            {(inventoryQueries.data ?? []).map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm border-t border-line pt-2 first:border-t-0 first:pt-0">
                <div>
                  <div className="font-medium">{item.productName}</div>
                  <div className="text-xs text-muted">{item.branchName}</div>
                </div>
                <div className="text-right">
                  <div className="tabular-nums">{item.stock} / {item.reorderPoint}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Link href="/inventory" className="text-sm text-primary hover:underline">
              Lihat semua →
            </Link>
          </div>
        </Section>

        <Section title="Minta agen">
          <textarea
            value={agentGoal}
            onChange={(e) => setAgentGoal(e.target.value)}
            placeholder="Jaga stok semua cabang minggu ini"
            className="w-full min-h-[80px] px-3 py-2 border border-line rounded text-sm mb-3"
          />
          <PrimaryButton
            onClick={() => agentMutation.mutate()}
            disabled={!agentGoal.trim() || agentMutation.isPending}
          >
            {agentMutation.isPending ? 'Menjalankan...' : 'Jalankan agen'}
          </PrimaryButton>
        </Section>
      </div>
    </div>
  );
}
