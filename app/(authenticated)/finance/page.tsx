'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Row } from '@/components/shared/Row';
import { Money } from '@/components/shared/Money';

const KATEGORI = ['Gaji karyawan', 'Sewa tempat', 'Listrik & air', 'Internet', 'Perabotan', 'Transportasi'];

export default function FinancePage() {
  const [data, setData] = useState<{ income: any[]; expenses: any[]; presets: any[] }>({ income: [], expenses: [], presets: [] });
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/finance');
    const json = await res.json();
    if (res.ok) setData(json);
    else setError(json.error);
  };
  useEffect(() => { load(); }, []);

  const send = async (body: object) => {
    setError('');
    const res = await fetch('/api/finance', { method: 'POST', body: JSON.stringify(body) });
    if (!res.ok) setError((await res.json()).error);
    load();
  };
  const setAmount = (nama: string, lama = '') => {
    const jumlah = Number((prompt(`Nominal ${nama} (Rp)`, String(lama)) ?? '').replace(/\D/g, ''));
    if (jumlah > 0) send({ nama, jumlah });
  };

  return (
    <>
      <PageHeader title="Keuangan" subtitle="Riwayat pemasukan dan pengeluaran" />
      <div className="px-4 py-5 lg:px-10 grid gap-5 lg:grid-cols-3 max-w-[1280px] mx-auto items-start">
        <Section title="Bayar pengeluaran">
          <div className="space-y-2">
            {KATEGORI.map((nama) => {
              const p = data.presets.find((x) => x.nama === nama);
              return (
                <div key={nama} className="flex gap-2">
                  <button
                    type="button"
                    className="flex-1 flex justify-between gap-2 border border-line rounded-xl px-3 py-2.5 text-sm bg-cream/50 hover:bg-lime"
                    onClick={() => {
                      if (!p) return setAmount(nama);
                      const keterangan = prompt(`Bayar ${nama} Rp${p.jumlah.toLocaleString('id-ID')}. Keterangan:`, '');
                      if (keterangan === null) return;
                      if (!keterangan.trim()) return setError('Keterangan wajib diisi');
                      send({ presetId: p.id, keterangan: keterangan.trim() });
                    }}
                  >
                    <span className="font-medium">{nama}</span>
                    <span>{p ? <Money value={p.jumlah} /> : 'Atur nominal'}</span>
                  </button>
                  {p && <button type="button" className="text-xs text-muted" onClick={() => setAmount(nama, p.jumlah)}>Ubah</button>}
                </div>
              );
            })}
            {error && <p className="text-sm text-danger">{error}</p>}
          </div>
        </Section>
        <Section title="Pengeluaran terakhir">
          {data.expenses.map((x) => (
            <Row key={x.id} label={`${x.tanggal} · ${x.kategori}${x.keterangan ? ' · ' + x.keterangan : ''}`} value={<Money value={x.jumlah} />} />
          ))}
        </Section>
        <Section title="Pemasukan terakhir">
          {data.income.map((x) => (
            <Row key={x.id} label={new Date(x.waktu).toLocaleString('id-ID')} value={<Money value={x.total} />} />
          ))}
        </Section>
      </div>
    </>
  );
}
