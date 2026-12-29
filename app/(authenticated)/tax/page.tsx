'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTaxSummary, approveTax, requestTaxCorrection } from '@/lib/api';
import type { TaxSummary } from '@/lib/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { Money } from '@/components/shared/Money';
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
      <div>
        <PageHeader title="Pajak" />
        <ErrorState message="Halaman ini hanya untuk owner." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Pajak" />
        <LoadingState />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div>
        <PageHeader title="Pajak" />
        <ErrorState message="Gagal memuat data pajak." onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="max-w-[720px] mx-auto">
      <PageHeader title="Pajak" />
      <div className="text-xs text-muted mb-4">
        Estimasi, bukan nasihat pajak. Periksa ke DJP atau konsultan pajak.
      </div>

      {!summary.applicable && (
        <Section>
          <div className="text-sm">{summary.notApplicableReason}</div>
          <div className="text-sm text-muted mt-2">Konsultasikan dengan konsultan pajak.</div>
        </Section>
      )}

      {summary.applicable && (
        <>
          <Section>
            <div className="text-3xl font-semibold tabular-nums mb-4">
              <Money value={summary.tax} />
            </div>
            <Row label="Jenis wajib pajak" value={summary.taxpayerType} />
            <Row label="Omzet bulan ini" value={<Money value={summary.monthRevenue} />} />
            <Row label="Kumulatif sebelumnya" value={<Money value={summary.previousCumulative} />} />
            <Row label="Kumulatif sekarang" value={<Money value={summary.cumulative} />} />
            <Row label="Dasar pengenaan" value={<Money value={summary.taxableBase} />} />
            <Row label="Pajak" value={<Money value={summary.tax} />} strong />
          </Section>

          {summary.billingCode && (
            <Section>
              <div className="text-sm text-muted">Kode setor</div>
              <div className="font-mono text-lg mt-1">{summary.billingCode}</div>
              <div className="text-xs text-muted mt-2">
                SIMULASI, tidak bisa dipakai membayar.
              </div>
            </Section>
          )}

          {summary.status === 'DRAFT' && (
            <div className="space-y-2 mt-4">
              <PrimaryButton
                onClick={() => setShowApprove(true)}
                disabled={approveMutation.isPending}
              >
                Data sudah benar, buat kode setor
              </PrimaryButton>
              <SecondaryButton
                onClick={() => setShowCorrect(true)}
                disabled={correctMutation.isPending}
              >
                Ada data yang salah
              </SecondaryButton>
            </div>
          )}

          {summary.status === 'DIKOREKSI' && (
            <div className="text-sm text-muted mt-4">Status: Dikoreksi</div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={showApprove}
        title="Buat kode setor?"
        message="Pastikan data sudah benar."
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
            <label className="block text-sm mb-2">Catatan (wajib):</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded text-sm min-h-[80px]"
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
    </div>
  );
}
