'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getBranches,
  getProducts,
  getInventory,
  createSale,
  previewImport,
  importSales,
} from '@/lib/api';
import type { CartItem, InventoryItem, Product, Branch } from '@/lib/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { Section } from '@/components/shared/Section';
import { Money } from '@/components/shared/Money';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { SecondaryButton } from '@/components/shared/SecondaryButton';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';

export default function PosPage() {
  const queryClient = useQueryClient();
  const [branchId, setBranchId] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [importRows, setImportRows] = useState<any[] | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);

  const { data: branches, isLoading: loadingBranches } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
  });

  const { data: products } = useQuery({ queryKey: ['products'], queryFn: getProducts });

  const { data: inventory } = useQuery({
    queryKey: ['inventory', branchId],
    queryFn: () => getInventory(branchId),
    enabled: !!branchId,
  });

  const stockMap = useMemo(() => {
    const m: Record<string, number> = {};
    (inventory ?? []).forEach((i: InventoryItem) => {
      m[i.productId] = i.stock;
    });
    return m;
  }, [inventory]);

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return (products ?? []).filter(
      (p: Product) =>
        p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [products, search]);

  const total = useMemo(() => {
    return cart.reduce((sum, c) => {
      const p = products?.find((x: Product) => x.id === c.productId);
      return sum + c.qty * (p?.price ?? 0);
    }, 0);
  }, [cart, products]);

  const addToCart = (product: Product) => {
    const stock = stockMap[product.id] ?? 0;
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id);
      if (existing) {
        if (existing.qty >= stock) return prev;
        return prev.map((c) =>
          c.productId === product.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      if (stock <= 0) return prev;
      return [...prev, { productId: product.id, qty: 1 }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    const stock = stockMap[productId] ?? 0;
    if (qty < 1) {
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      return;
    }
    const clamped = Math.min(qty, stock);
    setCart((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, qty: clamped } : c))
    );
  };

  const saveMutation = useMutation({
    mutationFn: () => createSale(branchId, cart),
    onSuccess: () => {
      setCart([]);
      queryClient.invalidateQueries({ queryKey: ['inventory', branchId] });
      alert('Transaksi disimpan');
    },
    onError: (e: any) => {
      if (e?.code === 'INSUFFICIENT_STOCK') {
        alert('Stok tidak mencukupi untuk salah satu barang.');
      } else {
        alert(e?.message || 'Gagal menyimpan transaksi');
      }
    },
  });

  const previewMutation = useMutation({
    mutationFn: (file: File) => previewImport(file),
    onSuccess: (rows) => setImportRows(rows),
  });

  const importMutation = useMutation({
    mutationFn: (rows: any[]) => importSales(rows),
    onSuccess: () => {
      setImportRows(null);
      setImportFile(null);
      queryClient.invalidateQueries();
      alert('Impor selesai');
    },
  });

  const handleBranchChange = (newBranch: string) => {
    if (cart.length > 0) {
      if (!confirm('Keranjang akan dikosongkan. Lanjut?')) return;
      setCart([]);
    }
    setBranchId(newBranch);
  };

  if (loadingBranches) {
    return (
      <div>
        <PageHeader title="Kasir" />
        <LoadingState />
      </div>
    );
  }

  const validImportRows = (importRows ?? []).filter((r: any) => !r.error);

  return (
    <div>
      <PageHeader title="Kasir" />

      <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-6">
        <div className="space-y-4">
          <Section>
            <label className="block text-sm mb-2">Cabang</label>
            <select
              value={branchId}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded"
            >
              <option value="">Pilih cabang</option>
              {(branches ?? []).map((b: Branch) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Section>

          <Section title="Produk">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau SKU"
              className="w-full px-3 py-2 border border-line rounded mb-3"
            />
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {filteredProducts.map((p: Product) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="w-full text-left flex justify-between items-center border border-line rounded p-3 hover:bg-line/50"
                >
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-muted">{p.sku}</div>
                  </div>
                  <div className="text-right">
                    <div className="tabular-nums"><Money value={p.price} /></div>
                    <div className="text-xs text-muted">stok {stockMap[p.id] ?? '-'}</div>
                  </div>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Impor CSV">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setImportFile(f);
                  previewMutation.mutate(f);
                }
              }}
              className="mb-3"
            />
            <a
              href="data:text/csv;charset=utf-8,waktu,cabang,sku,qty,harga%0A2026-12-28 14:30:00,Cabang A,BRS-5KG,2,75000"
              download="contoh.csv"
              className="text-sm text-primary hover:underline block mb-3"
            >
              Unduh contoh
            </a>
            {importRows && (
              <div className="space-y-2">
                {importRows.map((r: any) => (
                  <div key={r.line} className="text-sm border-t border-line pt-2">
                    Baris {r.line}: {r.sku} x{r.qty} — {r.error ? <span className="text-danger">{r.error}</span> : 'OK'}
                  </div>
                ))}
                <PrimaryButton
                  onClick={() => importMutation.mutate(validImportRows)}
                  disabled={validImportRows.length === 0 || importMutation.isPending}
                >
                  Impor {validImportRows.length} baris
                </PrimaryButton>
              </div>
            )}
          </Section>
        </div>

        <div className="mt-6 lg:mt-0">
          <div className="lg:sticky lg:top-8 border border-line rounded-md p-4 space-y-3">
            <div className="font-medium">Keranjang</div>
            {cart.length === 0 && (
              <div className="text-sm text-muted">Keranjang kosong.</div>
            )}
            {cart.map((c) => {
              const p = products?.find((x: Product) => x.id === c.productId);
              return (
                <div key={c.productId} className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex-1">
                    <div>{p?.name}</div>
                    <div className="text-xs text-muted tabular-nums">
                      <Money value={p?.price ?? 0} /> × {c.qty}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQty(c.productId, c.qty - 1)}
                      className="w-8 h-8 border border-line rounded"
                    >
                      -
                    </button>
                    <span className="w-8 text-center tabular-nums">{c.qty}</span>
                    <button
                      onClick={() => updateQty(c.productId, c.qty + 1)}
                      className="w-8 h-8 border border-line rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="border-t border-line pt-3 flex justify-between font-medium">
              <span>Total</span>
              <span className="tabular-nums"><Money value={total} /></span>
            </div>
            <PrimaryButton
              onClick={() => saveMutation.mutate()}
              disabled={cart.length === 0 || !branchId || saveMutation.isPending}
            >
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan transaksi'}
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}
