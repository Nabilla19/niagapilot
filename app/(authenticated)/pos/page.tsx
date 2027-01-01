'use client';

import { useState, useMemo, useEffect, type CSSProperties } from 'react';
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
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';

export default function PosPage() {
  const queryClient = useQueryClient();
  const [branchId, setBranchId] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [importRows, setImportRows] = useState<any[] | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);

  const {
    data: branches,
    isLoading: loadingBranches,
    error: errorBranches,
    refetch: refetchBranches,
  } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
  });

  useEffect(() => {
    if (!branchId && branches && branches.length > 0) {
      setBranchId(branches[0].id);
    }
  }, [branchId, branches]);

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

  const totalQty = useMemo(() => cart.reduce((sum, c) => sum + c.qty, 0), [cart]);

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
    if (newBranch === branchId) return;
    if (cart.length > 0) {
      if (!confirm('Keranjang akan dikosongkan. Lanjut?')) return;
      setCart([]);
    }
    setBranchId(newBranch);
  };

  if (loadingBranches) {
    return (
      <>
        <PageHeader title="Kasir" subtitle="Catat penjualan cabang" />
        <LoadingState />
      </>
    );
  }

  if (errorBranches) {
    return (
      <>
        <PageHeader title="Kasir" subtitle="Catat penjualan cabang" />
        <ErrorState message="Gagal memuat cabang." onRetry={() => refetchBranches()} />
      </>
    );
  }

  const validImportRows = (importRows ?? []).filter((r: any) => !r.error);
  const activeBranchName =
    branches?.find((b) => b.id === branchId)?.name ?? 'Belum dipilih';

  return (
    <>
      <PageHeader
        title="Kasir"
        subtitle={`Catat penjualan · Cabang aktif: ${activeBranchName}`}
        aside={
          <div className="bg-cream/10 border border-cream/25 rounded-[16px] px-4 py-2.5 text-left lg:text-right">
            <span className="text-xs text-cream/75 block">
              Total keranjang ({totalQty} item)
            </span>
            <b className="font-display text-2xl lg:text-3xl font-bold text-lime tabular-nums">
              <Money value={total} />
            </b>
          </div>
        }
      />

      <div className="px-4 py-5 lg:px-10 lg:py-6 max-w-[1280px] mx-auto">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:gap-6 items-stretch">
          {/* Kolom kiri: Pilih cabang + Katalog produk */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section title="Cabang aktif" className="np-anim" meta={`${branches?.length ?? 0} cabang`}>
              <div className="flex flex-wrap gap-2">
                {(branches ?? []).map((b: Branch) => {
                  const selected = b.id === branchId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBranchChange(b.id)}
                      className={`px-4 py-2.5 rounded-full text-sm font-semibold min-h-[44px] transition-all duration-200 ${selected
                        ? 'bg-forest text-cream shadow-sm'
                        : 'bg-cream text-ink border border-line hover:bg-line/50'
                        }`}
                    >
                      {b.name}
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section
              title="Katalog produk"
              meta={`${filteredProducts.length} item`}
              className="flex-1 flex flex-col np-anim"
            >
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau SKU produk..."
                aria-label="Cari produk"
                className="w-full bg-surface border border-line rounded-[12px] px-3.5 py-3 text-sm mb-3 focus:border-forest focus:outline-none transition-colors"
              />
              <div className="border border-line rounded-[12px] overflow-hidden flex-1 max-h-[440px] overflow-y-auto divide-y divide-line/70">
                {filteredProducts.length === 0 ? (
                  <div className="p-6 text-sm text-muted text-center">
                    Produk tidak ditemukan.
                  </div>
                ) : (
                  filteredProducts.map((p: Product) => {
                    const stock = branchId ? stockMap[p.id] ?? 0 : null;
                    const outOfStock = branchId !== '' && (stock ?? 0) <= 0;
                    const inCart = cart.find((c) => c.productId === p.id)?.qty ?? 0;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => addToCart(p)}
                        disabled={!branchId || outOfStock}
                        className="w-full text-left flex justify-between items-center gap-3 px-4 py-3 hover:bg-lime/20 active:bg-lime/30 transition-colors disabled:opacity-45 disabled:cursor-not-allowed min-h-[52px]"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-ink truncate flex items-center gap-2">
                            <span>{p.name}</span>
                            {inCart > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-forest text-cream text-[11px] font-bold tabular-nums">
                                {inCart} di keranjang
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted mt-0.5">
                            {p.sku} · {p.unit}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-semibold text-sm tabular-nums text-ink">
                            <Money value={p.price} />
                          </div>
                          <div
                            className={`text-xs tabular-nums ${outOfStock ? 'text-danger font-medium' : 'text-muted'
                              }`}
                          >
                            {branchId ? `stok ${stock}` : 'pilih cabang'}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </Section>
          </div>

          {/* Kolom kanan: Keranjang + Impor CSV */}
          <div className="flex flex-col gap-5 min-w-0">
            <Section
              title="Keranjang"
              meta={`${cart.length} jenis · ${totalQty} item`}
              className="np-anim"
            >
              {cart.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted bg-cream/40 rounded-[12px] border border-dashed border-line mb-4">
                  Ketuk produk di sebelah kiri untuk menambahkan ke keranjang.
                </div>
              ) : (
                <div className="divide-y divide-line/70 mb-4 max-h-[280px] overflow-y-auto">
                  {cart.map((c) => {
                    const p = products?.find((x: Product) => x.id === c.productId);
                    return (
                      <div
                        key={c.productId}
                        className="flex items-center justify-between gap-2 py-3 text-sm"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-ink truncate">{p?.name}</div>
                          <div className="text-xs text-muted tabular-nums">
                            <Money value={p?.price ?? 0} /> × {c.qty}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(c.productId, c.qty - 1)}
                            aria-label={`Kurangi ${p?.name ?? 'produk'}`}
                            className="w-9 h-9 border border-line rounded-full bg-cream hover:bg-line/60 font-bold transition-colors"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={c.qty}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => {
                              const n = Math.floor(Number(e.target.value));
                              if (n >= 1) updateQty(c.productId, n);
                            }}
                            aria-label={`Jumlah ${p?.name ?? 'produk'}`}
                            className="w-16 h-9 border border-line rounded-lg bg-surface text-center font-semibold tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => updateQty(c.productId, c.qty + 1)}
                            aria-label={`Tambah ${p?.name ?? 'produk'}`}
                            className="w-9 h-9 border border-line rounded-full bg-cream hover:bg-line/60 font-bold transition-colors"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="border-t border-line pt-3.5 mb-4 flex justify-between items-baseline font-semibold">
                <span className="text-sm text-muted">Total transaksi</span>
                <span className="font-display text-2xl font-bold tabular-nums text-ink">
                  <Money value={total} />
                </span>
              </div>

              <PrimaryButton
                onClick={() => saveMutation.mutate()}
                disabled={cart.length === 0 || !branchId || saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Menyimpan...' : 'Simpan transaksi'}
              </PrimaryButton>
            </Section>

          </div>
        </div>
      </div>
    </>
  );
}
