'use client';

import { useState } from 'react';
import type { PurchaseOrder } from '@/lib/types';

export function SendOrder({ order }: { order: PurchaseOrder }) {
  const [opened, setOpened] = useState(false);
  const text = `Halo ${order.vendorName}, kami pesan (${order.code}) untuk ${order.branchName}:\n` +
    order.items.map((i) => `- ${i.name} x ${i.qty}`).join('\n');
  const phone = (order.vendorPhone ?? '').replace(/\D/g, '').replace(/^0/, '62');

  const markSent = async () => {
    const res = await fetch(`/api/purchase-orders/${order.id}/send`, { method: 'POST' });
    if (!res.ok) return alert((await res.json()).error);
    location.reload();
  };

  return (
    <div className="border border-line rounded-2xl bg-surface p-4 space-y-2.5">
      <a
        href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noreferrer"
        onClick={() => setOpened(true)}
        className="block text-center rounded-full bg-lime text-ink font-semibold py-3"
      >
        1. Kirim pesanan via WhatsApp
      </a>
      <button
        type="button"
        onClick={markSent}
        disabled={!opened}
        className="w-full rounded-full border border-line py-3 text-sm font-semibold disabled:opacity-40"
      >
        2. Pesan sudah saya kirim
      </button>
    </div>
  );
}
