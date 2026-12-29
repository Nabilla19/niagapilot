'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getAgentRun, startAgentRun } from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { StatusText } from '@/components/shared/StatusText';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { SecondaryButton } from '@/components/shared/SecondaryButton';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';

export default function AgentPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const runId = params.id as string;

  const {
    data: run,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['agent-run', runId],
    queryFn: () => getAgentRun(runId),
    refetchInterval: (q) => {
      const status = q.state.data?.status;
      return status === 'BERJALAN' ? 1000 : false;
    },
  });

  const handleRerun = async () => {
    if (!run) return;
    try {
      const newRun = await startAgentRun(run.goal);
      router.push(`/agent/${newRun.id}`);
    } catch (e: any) {
      alert(e?.message || 'Gagal menjalankan ulang');
    }
  };

  if (user?.role !== 'owner') {
    return (
      <div>
        <PageHeader title="Langkah agen" backHref="/approvals" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[720px] mx-auto">
        <PageHeader title="Langkah agen" backHref="/approvals" />
        <LoadingState />
      </div>
    );
  }

  if (error || !run) {
    return (
      <div className="max-w-[720px] mx-auto">
        <PageHeader title="Langkah agen" backHref="/approvals" />
        <ErrorState
          message={(error as any)?.message || 'Run agen tidak ditemukan'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const isQuotaError = run.steps.some((s) =>
    (s.errorMessage || '').includes('AI_QUOTA') || (s.errorMessage || '').includes('Kuota')
  );

  return (
    <div className="max-w-[720px] mx-auto">
      <PageHeader title="Langkah agen" backHref="/approvals" meta={run.goal} />

      <div className="space-y-4">
        {run.steps.map((step, index) => (
          <Section key={step.id}>
            <div className="flex items-start gap-3">
              <div className="text-sm text-muted tabular-nums w-6">{index + 1}.</div>
              <div className="flex-1 space-y-1">
                <div className="font-medium">{step.title}</div>
                <div className="text-xs text-muted font-mono">{step.tool}</div>
                <div className="text-sm text-muted">{step.inputSummary}</div>
                <div className="text-sm">{step.outputSummary}</div>
                <StatusText
                  tone={
                    step.status === 'SELESAI'
                      ? 'ok'
                      : step.status === 'GAGAL'
                      ? 'danger'
                      : 'pending'
                  }
                  label={step.status}
                />
                {step.errorMessage && (
                  <div className="text-sm text-danger mt-1">{step.errorMessage}</div>
                )}
              </div>
            </div>
          </Section>
        ))}
      </div>

      {run.status === 'SELESAI' && run.poId && (
        <div className="mt-6">
          <PrimaryButton onClick={() => router.push(`/approvals/${run.poId}`)}>
            Tinjau pesanan
          </PrimaryButton>
        </div>
      )}

      {run.status === 'SELESAI' && !run.poId && (
        <div className="mt-6 text-sm text-muted">Tidak ada yang perlu dipesan</div>
      )}

      {run.status === 'GAGAL' && (
        <div className="mt-6 space-y-2">
          {isQuotaError && (
            <div className="text-sm text-muted">
              Kuota AI habis. Kasir dan stok tetap bisa dipakai.
            </div>
          )}
          <SecondaryButton onClick={handleRerun}>Jalankan ulang</SecondaryButton>
        </div>
      )}
    </div>
  );
}
