'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const LABEL: Record<string, string> = { DISETUJUI: 'Disetujui, belum dikirim', TERKIRIM: 'Sedang dikirim' };

export function ActiveOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const load = () =>
    fetch('/api/purchase-orders')
      .then((r) => r.json())
      .then((j) => setOrders((j.data ?? []).filter((o: any) => LABEL[o.status])));
  useEffect(() => { load(); }, []);
  if (!orders.length) return null;

  const receive = async (id: string) => {
    if (!confirm('Konfirmasi barang diterima?')) return;
    const res = await fetch(`/api/purchase-orders/${id}/receive`, { method: 'POST' });
    if (!res.ok) alert((await res.json()).error);
    location.reload();
  };

  return (
    <div className="px-4 lg:px-10 pt-5 max-w-[1280px] mx-auto">
      <div className="border border-line rounded-2xl bg-surface p-4">
        <h2 className="font-display font-bold text-ink mb-2">Pesanan yang perlu ditindaklanjuti</h2>
        {orders.map((o) => (
          <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 border-t border-line text-sm">
            <div>
              <div className="font-semibold text-ink">{o.code} · {o.vendorName}</div>
              <div className="text-xs text-muted">
                {o.branchName} · Rp{Number(o.total).toLocaleString('id-ID')} · {LABEL[o.status]}
              </div>
            </div>
            {o.status === 'DISETUJUI' ? (
              <Link href={`/approvals/${o.id}`} className="rounded-full bg-lime text-ink font-semibold px-4 py-2">
                Kirim pesanan
              </Link>
            ) : (
              <button type="button" onClick={() => receive(o.id)} className="rounded-full bg-lime text-ink font-semibold px-4 py-2">
                Barang diterima
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
