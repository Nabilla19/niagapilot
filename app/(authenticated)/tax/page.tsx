'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { Money } from '@/components/shared/Money';
import { PrimaryButton } from '@/components/shared/PrimaryButton';

// Bulan lalu, karena pajak disetor setelah bulannya selesai
function lastMonth() {
  const d = new Date();
  d.setDate(0);
  return d.toLocaleDateString('en-CA').slice(0, 7);
}

export default function TaxPage() {
  const [period, setPeriod] = useState(lastMonth);
  const [tax, setTax] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async (p: string) => {
    setTax(null);
    setError('');
    const res = await fetch(`/api/tax/${p}`);
    const json = await res.json();
    if (res.ok) setTax(json.data);
    else setError(json.error);
  };
  useEffect(() => { if (period) load(period); }, [period]);

  const pay = async () => {
    if (!confirm(`Catat pembayaran PPh ${period} sebesar Rp${tax.due.toLocaleString('id-ID')}?`)) return;
    setBusy(true);
    const res = await fetch(`/api/tax/${period}`, { method: 'POST' });
    if (res.ok) await load(period);
    else setError((await res.json()).error);
    setBusy(false);
  };

  return (
    <>
      <PageHeader title="Pajak" subtitle="Estimasi PPh Final UMKM (0,5%)" />
      <div className="px-4 py-5 max-w-[640px] mx-auto space-y-4">
        <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)} className="border border-line rounded-xl bg-surface px-3 py-2 text-sm" />
        {error && <p className="text-sm text-danger">{error}</p>}
        {!tax && !error && <p className="text-sm text-muted">Memuat...</p>}
        {tax && (
          <Section title={`Pajak bulan ${tax.period}`}>
            <Row label="Omzet bulan ini" value={<Money value={tax.monthRevenue} />} />
            <Row label="Estimasi pajak" value={<Money value={tax.tax} />} />
            {tax.paid > 0 && <Row label="Sudah dicatat dibayar" value={<Money value={tax.paid} />} />}
            {tax.taxpayerType === 'ORANG_PRIBADI' && (
              <Row label="Sisa batas bebas pajak tahun ini" value={<Money value={Math.max(0, 500_000_000 - tax.cumulative)} />} />
            )}
            <div className="mt-4">
              {!tax.applicable ? (
                <p className="text-sm text-danger">{tax.notApplicableReason}</p>
              ) : tax.due > 0 ? (
                <PrimaryButton onClick={pay} disabled={busy}>
                  Bayar pajak ini (Rp{tax.due.toLocaleString('id-ID')})
                </PrimaryButton>
              ) : (
                <p className="text-sm font-medium text-ink">✅ Belum ada pajak yang perlu dibayar.</p>
              )}
            </div>
            <p className="text-xs text-muted mt-3">
              Estimasi, bukan nasihat pajak. Tombol bayar hanya mencatat pengeluaran; setoran asli tetap lewat DJP.
            </p>
          </Section>
        )}
      </div>
    </>
  );
}
