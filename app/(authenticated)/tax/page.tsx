'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTaxSummary, approveTax, requestTaxCorrection } from '@/lib/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { Money } from '@/components/shared/Money';
import { StatusText } from '@/components/shared/StatusText';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { SecondaryButton } from '@/components/shared/SecondaryButton';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/lib/auth';

export default function TaxPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const period = '2026-12';

  const [showApprove, setShowApprove] = useState(false);
  const [showCorrect, setShowCorrect] = useState(false);
  const [note, setNote] = useState('');

  const {
    data: summary,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['tax', period],
    queryFn: () => getTaxSummary(period),
  });

  const approveMutation = useMutation({
    mutationFn: () => approveTax(period, summary!.version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tax', period] });
    },
    onError: (e: any) => {
      if (e?.code === 'STALE') {
        alert('Data berubah, tinjau ulang.');
        refetch();
      } else {
        alert(e?.message || 'Gagal');
      }
    },
  });

  const correctMutation = useMutation({
    mutationFn: () => requestTaxCorrection(period, note),
    onSuccess: () => {
      setShowCorrect(false);
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['tax', period] });
    },
    onError: (e: any) => {
      if (e?.code === 'STALE') {
        alert('Data berubah, tinjau ulang.');
        refetch();
      } else {
        alert(e?.message || 'Gagal');
      }
    },
  });

  if (user?.role !== 'owner') {
    return (
      <>
        <PageHeader title="Pajak" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <PageHeader title="Pajak" subtitle={`Periode ${period}`} />
        <LoadingState />
      </>
    );
  }

  if (error || !summary) {
    return (
      <>
        <PageHeader title="Pajak" subtitle={`Periode ${period}`} />
        <ErrorState message="Gagal memuat data pajak." onRetry={() => refetch()} />
      </>
    );
  }

  const thresholdLimit = 500_000_000;
  const thresholdPct = Math.min(100, Math.round((summary.cumulative / thresholdLimit) * 100));

  return (
    <>
      <PageHeader
        title="Pajak"
        subtitle={`Estimasi PPh Final UMKM · Periode ${summary.period}`}
        aside={
          summary.applicable ? (
            <div className="lg:text-right">
              <span className="text-xs text-cream/75 block">Estimasi pajak terutang</span>
              <div className="font-display text-3xl lg:text-4xl font-bold text-lime tabular-nums">
                <Money value={summary.tax} />
              </div>
            </div>
          ) : undefined
        }
      />

      <div className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] mx-auto">
        {!summary.applicable ? (
          <Section title="Tidak memenuhi kriteria">
            <div className="text-sm text-ink">{summary.notApplicableReason}</div>
            <div className="text-sm text-muted mt-2">
              Konsultasikan dengan konsultan pajak.
            </div>
          </Section>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:gap-6 items-stretch">
            {/* Kolom kiri: rincian & kode setor */}
            <div className="flex flex-col gap-5 min-w-0">
              <Section
                title="Ringkasan perhitungan"
                meta={
                  <StatusText
                    tone={
                      summary.status === 'DISETUJUI'
                        ? 'ok'
                        : summary.status === 'DIKOREKSI'
                        ? 'danger'
                        : 'pending'
                    }
                    label={summary.status}
                  />
                }
              >
                <Row label="Jenis wajib pajak" value={summary.taxpayerType} />
                <Row label="Omzet bulan ini" value={<Money value={summary.monthRevenue} />} />
                <Row
                  label="Kumulatif sebelumnya"
                  value={<Money value={summary.previousCumulative} />}
                />
                <Row
                  label="Kumulatif sekarang"
                  value={<Money value={summary.cumulative} />}
                />
                <Row
                  label="Dasar pengenaan"
                  value={<Money value={summary.taxableBase} />}
                />
                <Row label="Pajak" value={<Money value={summary.tax} />} strong />
              </Section>

              <Section title="Kode setor e-Billing" className="flex-1 flex flex-col justify-between">
                {summary.billingCode ? (
                  <div className="bg-cream/70 border border-line rounded-[12px] p-4">
                    <div className="font-mono text-xl font-bold text-forest tracking-wider">
                      {summary.billingCode}
                    </div>
                    <div className="text-xs text-muted mt-1.5">
                      SIMULASI, tidak bisa dipakai membayar.
                    </div>
                  </div>
                ) : (
                  <div className="bg-cream/40 border border-dashed border-line rounded-[12px] p-4 text-sm text-muted">
                    Kode setor simulasi belum diterbitkan. Setujui ringkasan data pajak di sebelah kanan untuk membuat kode setor.
                  </div>
                )}
                <div className="mt-4 pt-3 border-t border-line/60 flex justify-between text-xs text-muted">
                  <span>Tarif acuan PPh Final UMKM</span>
                  <span className="font-semibold text-ink">0,5% (PP 55/2022)</span>
                </div>
              </Section>
            </div>

            {/* Kolom kanan: batas omzet, persetujuan, & catatan */}
            <div className="flex flex-col gap-5 min-w-0">
              <Section title="Progres omzet tahun berjalan">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted">Kumulatif omzet</span>
                  <span className="font-semibold tabular-nums">
                    <Money value={summary.cumulative} />
                  </span>
                </div>
                <div className="h-2.5 bg-line/60 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-forest rounded-full np-bar-fill"
                    style={{ width: `${thresholdPct}%` }}
                  />
                </div>
                <p className="text-xs text-muted">
                  Acuan batas bebas pajak Orang Pribadi Rp500.000.000 per tahun ({thresholdPct}%).
                </p>
              </Section>

              <Section
                title="Gerbang persetujuan data pajak"
                className="flex-1 flex flex-col justify-between"
              >
                <p className="text-xs text-muted mb-4 leading-relaxed">
                  Estimasi, bukan nasihat pajak. Periksa kembali kesesuaian omzet sebelum membuat kode setor simulasi atau ajukan koreksi ke DJP / konsultan pajak.
                </p>

                {summary.status === 'DRAFT' ? (
                  <div className="space-y-2.5">
                    <PrimaryButton
                      onClick={() => setShowApprove(true)}
                      disabled={approveMutation.isPending}
                    >
                      {approveMutation.isPending
                        ? 'Memproses...'
                        : 'Data sudah benar, buat kode setor'}
                    </PrimaryButton>
                    <SecondaryButton
                      onClick={() => setShowCorrect(true)}
                      disabled={correctMutation.isPending}
                    >
                      Ada data yang salah
                    </SecondaryButton>
                  </div>
                ) : (
                  <div className="bg-cream/60 rounded-[12px] p-3.5 text-sm text-ink">
                    Status periode ini: <strong>{summary.status}</strong>.
                  </div>
                )}
              </Section>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showApprove}
        title="Buat kode setor?"
        message="Pastikan data omzet dan perhitungan sudah benar."
        confirmLabel="Buat kode"
        onConfirm={() => {
          setShowApprove(false);
          approveMutation.mutate();
        }}
        onCancel={() => setShowApprove(false)}
      />

      <ConfirmDialog
        isOpen={showCorrect}
        title="Ajukan koreksi?"
        message={
          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Catatan koreksi (wajib):
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Jelaskan data yang perlu diperbaiki..."
              className="w-full bg-surface border border-line rounded-[12px] px-3 py-2.5 text-sm min-h-[84px] focus:border-forest focus:outline-none"
            />
          </div>
        }
        confirmLabel="Kirim koreksi"
        onConfirm={() => {
          if (!note.trim()) {
            alert('Catatan wajib diisi');
            return;
          }
          correctMutation.mutate();
        }}
        onCancel={() => {
          setShowCorrect(false);
          setNote('');
        }}
      />
    </>
  );
}
