'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';

const input = 'border border-line rounded-xl bg-surface px-3 py-2 text-sm min-w-0';
const button = 'rounded-full bg-lime text-ink font-semibold text-sm px-5 py-2.5';

export function StockActions() {
  const { user } = useAuth();
  const [data, setData] = useState<{ branches: any[]; products: any[] }>({ branches: [], products: [] });
  const [mode, setMode] = useState<'' | 'tambah' | 'baru'>('');
  const [f, setF] = useState<Record<string, string>>({});
  useEffect(() => { fetch('/api/stock').then((r) => r.json()).then(setData); }, []);
  if (user?.role !== 'owner') return null;

  const field = (key: string, label: string, type = 'number') => (
    <input className={input} type={type} min={0} placeholder={label} value={f[key] ?? ''} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
  );
  const select = (key: string, label: string, list: any[]) => (
    <select className={input} value={f[key] ?? ''} onChange={(e) => setF({ ...f, [key]: e.target.value })}>
      <option value="">{label}</option>
      {list.map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}
    </select>
  );
  const save = async () => {
    const res = await fetch('/api/stock', { method: 'POST', body: JSON.stringify({ ...f, baru: mode === 'baru' }) });
    if (!res.ok) return alert((await res.json()).error);
    location.reload();
  };

  return (
    <div className="px-4 lg:px-10 pt-5 max-w-[1280px] mx-auto">
      <div className="flex gap-2">
        <button type="button" className={button} onClick={() => setMode('tambah')}>+ Tambah stok</button>
        <button type="button" className={button} onClick={() => setMode('baru')}>+ Barang baru</button>
      </div>
      {mode && (
        <div className="mt-3 grid gap-2 sm:grid-cols-4 border border-line rounded-2xl bg-surface p-4">
          {select('branch', 'Pilih cabang', data.branches)}
          {mode === 'tambah' ? select('product', 'Pilih barang', data.products) : (
            <>
              {field('nama', 'Nama barang', 'text')}
              {field('sku', 'Kode barang', 'text')}
              {field('jual', 'Harga jual')}
              {field('batas', 'Batas restok')}
            </>
          )}
          {field('qty', 'Jumlah masuk')}
          {field('beli', 'Harga beli per unit')}
          <button type="button" className={button} onClick={save}>Simpan</button>
          <button type="button" className="text-sm text-muted" onClick={() => setMode('')}>Batal</button>
        </div>
      )}
    </div>
  );
}
