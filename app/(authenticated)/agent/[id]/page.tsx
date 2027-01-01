'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAgentRun, getOrder, startAgentRun } from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { Money } from '@/components/shared/Money';
import { StatusText } from '@/components/shared/StatusText';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { SecondaryButton } from '@/components/shared/SecondaryButton';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';

const ICONS: Record<string, string> = {
  get_low_stock: '📦',
  get_vendor_options: '🚚',
  check_cash_budget: '💰',
  create_purchase_order_draft: '📝',
};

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

  const { data: generatedOrder } = useQuery({
    queryKey: ['order', run?.poId],
    queryFn: () => getOrder(run!.poId!),
    enabled: !!run?.poId,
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
      <>
        <PageHeader title="Langkah agen" backHref="/approvals" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <PageHeader title="Langkah agen" backHref="/approvals" />
        <LoadingState />
      </>
    );
  }

  if (error || !run) {
    return (
      <>
        <PageHeader title="Langkah agen" backHref="/approvals" />
        <ErrorState
          message={(error as any)?.message || 'Run agen tidak ditemukan'}
          onRetry={() => refetch()}
        />
      </>
    );
  }

  const isQuotaError = run.steps.some(
    (s) =>
      (s.errorMessage || '').includes('AI_QUOTA') ||
      (s.errorMessage || '').includes('Kuota')
  );

  const completedSteps = run.steps.filter((s) => s.status === 'SELESAI').length;

  return (
    <>
      <PageHeader
        title="Langkah agen"
        subtitle="Jejak pemeriksaan stok, supplier, kurir, dan kas"
        backHref="/approvals"
        meta={run.goal}
        aside={
          <div className="lg:text-right">
            <span className="text-xs text-cream/75 block">Progres eksekusi</span>
            <div className="font-display text-2xl lg:text-3xl font-bold text-lime tabular-nums">
              {completedSteps}/{run.steps.length} langkah
            </div>
          </div>
        }
      />

      <div className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] mx-auto">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:gap-6 items-start">
          {/* Kolom kiri: Rangkaian langkah */}
          <Section
            title="Rangkaian langkah"
            meta={`${completedSteps}/${run.steps.length} selesai`}
            className="flex flex-col"
          >
            <ol className="space-y-4 flex-1">
              {run.steps.map((step, index) => {
                const isLast = index === run.steps.length - 1;
                return (
                  <li key={step.id} className="relative pl-10">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[11px] top-7 bottom-[-14px] w-0.5 bg-line"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0.5 w-6 h-6 rounded-full text-xs font-bold grid place-items-center tabular-nums ${isLast && step.status === 'SELESAI'
                          ? 'bg-lime text-ink'
                          : 'bg-forest text-cream'
                        }`}
                    >
                      {index + 1}
                    </span>
                    <div className="rounded-[14px] border border-line bg-cream/40 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-ink">
                          {ICONS[step.tool] ?? '⚙️'} {step.title}
                        </span>
                        <StatusText
                          tone={step.status === 'SELESAI' ? 'ok' : step.status === 'GAGAL' ? 'danger' : 'pending'}
                          label={step.status === 'SELESAI' ? 'Selesai' : step.status === 'GAGAL' ? 'Gagal' : 'Proses'}
                        />
                      </div>
                      <p className="text-xs text-muted mt-1">{step.inputSummary}</p>
                      <p className="text-base font-medium text-ink mt-2 break-words">{step.outputSummary}</p>
                      {step.errorMessage && (
                        <p className="text-sm text-danger mt-1 break-words">{step.errorMessage}</p>
                      )}
                      <span className="inline-block mt-2 text-[11px] font-mono text-muted">tool: {step.tool}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Section>

          {/* Kolom kanan: Ringkasan eksekusi + Pratinjau Draf PO */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section title="Ringkasan eksekusi">
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-muted block">Tujuan</span>
                  <span className="font-medium text-ink">{run.goal}</span>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-line/60">
                  <span className="text-muted">Status</span>
                  <StatusText
                    tone={
                      run.status === 'SELESAI'
                        ? 'ok'
                        : run.status === 'GAGAL'
                          ? 'danger'
                          : 'pending'
                    }
                    label={run.status}
                  />
                </div>
              </div>
            </Section>

            {generatedOrder ? (
              <Section
                title="Draf pesanan dihasilkan"
                meta={generatedOrder.code}
                className="flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="bg-cream/60 rounded-[12px] p-3.5 mb-3">
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-display font-bold text-base text-ink">
                        {generatedOrder.branchName}
                      </span>
                      <span className="font-display font-bold text-lg text-forest tabular-nums">
                        <Money value={generatedOrder.total} />
                      </span>
                    </div>
                    <div className="text-xs text-muted mt-1">
                      {generatedOrder.vendorName} · {generatedOrder.courierName} (est.{' '}
                      {generatedOrder.etaDays} hari)
                    </div>
                  </div>

                  <div className="divide-y divide-line/70 mb-3">
                    {generatedOrder.items.map((item) => (
                      <Row
                        key={item.productId}
                        label={`${item.name} × ${item.qty}`}
                        value={<Money value={item.qty * item.unitPrice} />}
                      />
                    ))}
                    <Row
                      label="Ongkos kirim"
                      value={<Money value={generatedOrder.shippingCost} />}
                    />
                    <Row
                      label="Kas tersedia"
                      value={<Money value={generatedOrder.cashAvailable} />}
                    />
                  </div>

                  {generatedOrder.deferredItems.length > 0 && (
                    <div className="text-xs text-muted bg-cream/50 rounded-[8px] px-3 py-2 mb-4">
                      Ditunda: {generatedOrder.deferredItems.join(', ')}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 pt-2">
                  <PrimaryButton onClick={() => router.push(`/approvals/${generatedOrder.id}`)}>
                    Tinjau & setujui pesanan
                  </PrimaryButton>
                  <SecondaryButton onClick={() => router.push('/dashboard')}>
                    Kembali ke Dashboard
                  </SecondaryButton>
                </div>
              </Section>
            ) : (
              <Section
                title="Hasil & tindakan"
                className="flex-1 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {run.status === 'SELESAI' && !run.poId && (
                    <div className="text-sm text-muted bg-cream/60 rounded-[12px] p-3.5">
                      ✅ Agen selesai. Tidak ada draf pesanan baru. Lihat hasil tiap langkah untuk alasannya.
                    </div>
                  )}
                  {run.status === 'GAGAL' && !isQuotaError && (
                    <div className="text-sm text-danger bg-cream/60 rounded-[12px] p-3.5">
                      Agen gagal dijalankan. Coba jalankan ulang.
                    </div>
                  )}
                  {run.status === 'GAGAL' && isQuotaError && (
                    <div className="text-sm text-muted bg-cream/60 rounded-[12px] p-3.5">
                      Kuota AI habis. Kasir dan stok tetap bisa dipakai seperti biasa.
                    </div>
                  )}
                  {run.status === 'BERJALAN' && (
                    <div className="text-sm text-muted bg-cream/60 rounded-[12px] p-3.5">
                      Agen sedang memeriksa data penjualan, stok, supplier, dan kas...
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 mt-4">
                  {run.status === 'SELESAI' && run.poId && (
                    <PrimaryButton onClick={() => router.push(`/approvals/${run.poId}`)}>
                      Tinjau pesanan
                    </PrimaryButton>
                  )}
                  {run.status === 'GAGAL' && (
                    <PrimaryButton onClick={handleRerun}>Jalankan ulang</PrimaryButton>
                  )}
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center w-full py-3 px-5 rounded-full border border-line bg-surface text-sm font-medium text-ink hover:bg-cream transition-colors"
                  >
                    Kembali ke Dashboard
                  </Link>
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>
    </>
  );
}