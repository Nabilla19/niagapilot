# NiagaPilot AI
**Autonomous Retail POS, Tax Compliance & Smart Logistics Orchestrator**

Dokumen rancangan untuk Tech League 2026, cabang Software Development.
Tema: *Agentic Era: Human-AI Collaboration in the Digital Economy*

**Label prioritas**
- **[P0]** wajib ada di demo
- **[P1]** dikerjakan kalau P0 sudah stabil
- **[P2]** pengembangan setelah lomba. Boleh ditulis di *roadmap*, jangan diklaim sudah jadi.

---

## 1. Ringkasan

NiagaPilot AI adalah agen *back-office* yang menghubungkan kasir (POS), pengadaan dan logistik, serta pajak. Agen memantau penjualan, memperkirakan stok habis, membandingkan *supplier* dan kurir, menyiapkan pesanan, dan menghitung estimasi pajak. Uang tidak keluar tanpa persetujuan pemilik.

## 2. Latar Belakang

**Masalah:** data penjualan, pemesanan stok, dan pajak berjalan terpisah. Dampak yang diduga:
1. Stok habis mendadak.
2. Biaya pengiriman boros.
3. Terlambat setor atau lapor pajak.

**Target pengguna utama:** pemilik ritel UMKM berkembang dengan 2 cabang atau lebih, berbentuk usaha orang pribadi atau PT Perorangan.

**Batasan ruang lingkup:** ritel barang jadi, maksimal 3 cabang, data sintetis, integrasi eksternal tiruan.

**Bukti yang harus dikumpulkan (belum ada):**
- [ ] Wawancara 3-5 pemilik ritel.
- [ ] Seberapa sering stok habis dalam sebulan?
- [ ] Berapa jam per minggu untuk merekap dan memesan?
- [ ] Pernah terlambat urusan pajak? Kenapa?
- [ ] Data resmi UMKM Indonesia beserta sumbernya (gaya IEEE).

> Jangan menulis angka di proposal yang belum ada sumbernya.

## 3. Solusi dan Fitur

| No | Fitur | Isi | Prioritas |
|---|---|---|---|
| 1 | POS sederhana | Catat transaksi, impor CSV, stok otomatis berkurang | P0 |
| 2 | Agen restok | Prediksi habis, *reorder point*, bandingkan *supplier* dan kurir, draf PO | P0 |
| 3 | Dashboard persetujuan | Setujui, ubah, tolak, lihat alasan dan jejak agen | P0 |
| 4 | Estimasi pajak | PPh Final UMKM dan draf ringkasan setor | P0 |
| 5 | Multi-cabang | Gabung pesanan antar-cabang, usul transfer stok | P1 |
| 6 | OCR faktur *supplier* | Baca foto faktur, pengguna mengoreksi | P1 |
| 7 | PPN dan e-Faktur | Untuk Pengusaha Kena Pajak | P2 |
| 8 | Integrasi *omnichannel* dan API resmi | Marketplace, kurir, bank | P2 |

**Keunggulan yang diusulkan:** pesanan dicek terhadap kas dan cadangan pajak, dan setiap usulan disertai alasan. Bandingkan dengan 2-3 aplikasi POS yang sudah ada sebelum mengklaimnya sebagai keunggulan.

## 4. Pemenuhan Kriteria Tema

| Kriteria | Implementasi |
|---|---|
| Bukan sekadar chatbot | Agen mengubah data: draf PO, status pesanan, catatan pajak |
| *Tool calling* | Kueri basis data, API tiruan, *webhook* |
| *Reasoning* dan *task decomposition* | Satu tujuan dipecah menjadi beberapa langkah, menyesuaikan hasil tiap *tool* |
| *Human-in-the-loop* | Dua gerbang persetujuan yang dikunci di *server* |

## 5. Alur Kerja

**Contoh perintah:** "Jaga stok semua cabang minggu ini dan pastikan pajak bulan berjalan aman."

```mermaid
flowchart TD
  A[Perintah pemilik] --> B[Agen membuat rencana]
  B --> C[Baca penjualan dan stok]
  C --> D[Hitung reorder point]
  D --> E[Bandingkan supplier dan kurir]
  E --> F[Cek kas dan estimasi pajak]
  F -->|Kas cukup| G[Draf PO]
  F -->|Kas kurang| H[Kurangi atau prioritaskan pesanan]
  H --> G
  G --> I{Gerbang 1: setujui belanja?}
  I -->|Setuju| J[Kirim PO dan jadwalkan kurir tiruan]
  I -->|Ubah| E
  I -->|Tolak| K[Catat alasan]
  F --> L[Draf ringkasan pajak]
  L --> M{Gerbang 2: data pajak benar?}
  M -->|Setuju| N[Buat draf kode setor SIMULASI]
  M -->|Koreksi| L
```

### Status pesanan
`DRAFT → MENUNGGU_PERSETUJUAN → DISETUJUI → TERKIRIM → DITERIMA`
Cabang lain: `DITOLAK`, `KEDALUWARSA` (harga atau stok berubah), `GAGAL`.

Stok bertambah hanya saat status `DITERIMA`.

## 6. Logika Perhitungan

Semua angka dihitung dengan kode. LLM mengatur urutan langkah dan menjelaskan hasil.

### Stok
```
rata_harian   = rata-rata terjual per hari (28 hari, dibobot hari dalam minggu)
safety_stock  = 1,65 x simpangan_baku_harian x akar(lead_time_hari)
reorder_point = rata_harian x lead_time + safety_stock
jumlah_pesan  = rata_harian x hari_cakupan + safety_stock - stok - sedang_dipesan
```
`jumlah_pesan` dibulatkan ke atas sesuai minimum order. Kalau data kurang dari 14 hari, tampilkan "data belum cukup" dan minta input manual.

### Pemilihan supplier
`total = harga x jumlah + ongkir`. Buang opsi yang estimasi tibanya melewati perkiraan stok habis, lalu pilih total termurah.

### Kas yang boleh dipakai
```
kas_tersedia = saldo - tagihan_terjadwal - cadangan_pajak - cadangan_minimum
```

### Pajak
Aturan berdasarkan PP 20/2026 yang merevisi PP 55/2022, dari sumber sekunder. **Cek ke teks resmi dan DJP sebelum dipakai.**

- Tarif PPh Final UMKM 0,5% dari omzet bruto, batas omzet Rp4,8 miliar per tahun.
- Berlaku untuk orang pribadi, PT Perorangan, dan koperasi. PT, CV, dan firma yang baru terdaftar tidak bisa memakainya; yang lama punya masa transisi.
- Orang pribadi: omzet kumulatif sampai Rp500 juta setahun tidak dikenai PPh. PT Perorangan dan koperasi tidak mendapat fasilitas ini.
- Omzet dihitung per wajib pajak, jadi semua cabang dijumlahkan.

```
jika orang_pribadi:
    kena_pajak = max(0, omzet_kumulatif_kini - max(omzet_kumulatif_lalu, 500 juta))
jika pt_perorangan:
    kena_pajak = omzet_bulan_ini
pph = kena_pajak x 0,5%
```

- Jenis usaha lain atau omzet di atas batas: aplikasi **berhenti menghitung** dan menyarankan konsultan pajak.
- PPN tidak dihitung di versi lomba.
- Kode *billing* di demo adalah **simulasi** dan diberi label jelas.
- Tenggat setor diambil dari tabel konfigurasi yang sudah diverifikasi.

## 7. Daftar Tool Agen

| Tool | Input | Output | Butuh setuju | Prioritas |
|---|---|---|---|---|
| `query_pos_sales_velocity` | cabang, produk, hari | rata-rata, simpangan | Tidak | P0 |
| `get_stock_levels` | cabang | stok, sedang dipesan | Tidak | P0 |
| `update_stock_threshold` | produk, cabang, nilai | nilai baru | Tidak, tetapi dicatat | P1 |
| `fetch_vendor_catalog_api` | daftar produk | harga, stok, minimum order, waktu kirim | Tidak | P0 |
| `compare_courier_rates_api` | asal, tujuan, berat | tarif, estimasi | Tidak | P0 |
| `check_cash_budget` | tanggal | kas tersedia | Tidak | P0 |
| `create_purchase_order_draft` | vendor, item, kurir | `po_id` | Tidak | P0 |
| `trigger_purchase_order_webhook` | `po_id`, `approval_id` | status kirim | **Ya (Gerbang 1)** | P0 |
| `calculate_tax_liability` | periode | rincian estimasi | Tidak | P0 |
| `generate_efaktur_ebilling_draft` | `tax_id`, `approval_id` | draf simulasi | **Ya (Gerbang 2)** | P0 (e-Billing), P2 (e-Faktur) |
| `ocr_supplier_tax_invoice` | gambar | data faktur | Konfirmasi pengguna | P1 |

### Aturan pengaman [P0]
1. *Server* menolak *tool* berisiko tanpa `approval_id` yang sah.
2. Persetujuan terikat pada *hash* isi draf. Kalau isi berubah, harus disetujui ulang.
3. Satu persetujuan hanya sekali pakai (cegah pesanan ganda).
4. Agen tidak punya *tool* untuk membuat persetujuan.
5. Teks dari *supplier* atau faktur diperlakukan sebagai data, bukan perintah.
6. Batas maksimal 12 langkah per sesi agen.

### Instruksi sistem agen (draf)
```
Kamu agen operasional ritel. Pecah tujuan pemilik menjadi langkah.
Ambil angka hanya dari hasil tool. Jangan mengarang harga, stok, atau pajak.
Kalau data kurang atau meragukan, tanyakan.
Jangan menyatakan pesanan terkirim sebelum tool mengonfirmasi.
Jelaskan alasan tiap usulan dengan singkat.
```

## 8. Stack Rekomendasi

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript | Satu repo untuk UI dan API |
| UI | Tailwind CSS + shadcn/ui, Lucide | Cepat dan konsisten |
| Grafik | Recharts | Grafik penjualan dan stok |
| Data di klien | TanStack Query | Status agen dan persetujuan |
| Backend | Next.js Route Handlers | Tidak perlu server terpisah |
| Validasi | Zod | Validasi input dan argumen *tool* |
| Database | Supabase (PostgreSQL) | Database, Auth, Storage |
| Keamanan data | Row Level Security | Data tiap usaha terpisah |
| AI | Gemini API dengan *function calling* (`@google/genai`) | *Tool calling* dan baca gambar |
| API tiruan | Route `/api/mock/*` | Vendor, kurir, pajak |
| Uji | Vitest, Playwright [P1] | Uji rumus dan alur |
| Deploy | Vercel | URL publik |

**Sengaja tidak dipakai:** *microservice*, *framework* multi-agen, dan model prediksi yang dilatih sendiri. Satu agen dengan *tool* yang rapi cukup.

Catat versi *library* dari `package.json` ke proposal. Cek batas paket gratis Gemini, Supabase, dan Vercel sebelum mulai. Nama model disimpan di variabel `GEMINI_MODEL`.

## 9. Arsitektur

```mermaid
flowchart LR
  U[Pemilik / Kasir] --> FE[Next.js UI]
  FE --> API[Route Handlers]
  API --> ORC[Orkestrator Agen]
  ORC <--> LLM[Gemini API]
  ORC --> T[Lapisan Tool + Zod]
  T --> DB[(Supabase PostgreSQL)]
  T --> MOCK[API tiruan: vendor, kurir, pajak]
  API --> GATE[Penjaga Persetujuan]
  GATE --> T
```

## 10. Skema Database

| Tabel | Kolom penting |
|---|---|
| `businesses` | id, nama, jenis_wp, saldo_kas, cadangan_minimum |
| `users` | id, business_id, role (`owner`, `cashier`) |
| `branches` | id, business_id, nama, alamat |
| `products` | id, business_id, sku, nama, satuan, berat, harga_jual |
| `inventory` | branch_id, product_id, stok, reorder_point |
| `sales` | id, branch_id, waktu, total |
| `sale_items` | sale_id, product_id, qty, harga |
| `vendors` | id, business_id, nama, lead_time_hari |
| `vendor_products` | vendor_id, product_id, harga, min_order |
| `purchase_orders` | id, branch_id, vendor_id, kurir, ongkir, total, status, hash_isi |
| `po_items` | po_id, product_id, qty, harga |
| `scheduled_bills` | id, business_id, nama, jumlah, jatuh_tempo |
| `tax_records` | id, business_id, periode, omzet, kena_pajak, pph, status |
| `approvals` | id, user_id, tipe, target_id, hash_isi, keputusan, dipakai_pada |
| `agent_runs` | id, business_id, tujuan, status |
| `agent_steps` | run_id, urutan, tool, input, output, durasi |

## 11. API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/sales` | Simpan transaksi |
| POST | `/api/sales/import` | Impor CSV |
| GET | `/api/inventory` | Stok per cabang |
| POST | `/api/agent/runs` | Mulai agen dengan tujuan |
| GET | `/api/agent/runs/:id` | Status dan jejak langkah |
| GET | `/api/approvals` | Daftar menunggu |
| POST | `/api/approvals/:id` | Setujui atau tolak (hanya `owner`) |
| POST | `/api/purchase-orders/:id/receive` | Barang diterima |
| GET | `/api/tax/:periode` | Ringkasan pajak |
| GET/POST | `/api/mock/vendors`, `/api/mock/couriers`, `/api/mock/billing` | Simulasi eksternal |

## 12. Halaman Frontend

| Halaman | Isi | Prioritas |
|---|---|---|
| `/login` | Masuk, akun demo | P0 |
| `/dashboard` | Stok kritis, kas, omzet, tombol jalankan agen | P0 |
| `/pos` | Input transaksi, impor CSV | P0 |
| `/inventory` | Stok per cabang | P0 |
| `/agent/[id]` | Langkah agen secara langsung | P0 |
| `/approvals` | Rincian biaya, alasan, alternatif, tombol keputusan | P0 |
| `/tax` | Omzet kumulatif, estimasi, label simulasi | P0 |
| `/settings` | Produk, vendor, cabang | P1 |

**Desain:** utamakan layar HP, tombol persetujuan jelas, angka uang rata kanan, ada status memuat, kosong, dan gagal.

## 13. Struktur Folder

```
niagapilot/
├─ app/            (halaman dan api)
├─ components/
├─ lib/
│  ├─ agent/       (orkestrator, prompt)
│  ├─ tools/       (satu file per tool)
│  ├─ domain/      (stok, kas, pajak)
│  └─ approval/
├─ supabase/       (migrasi, seed)
├─ tests/
├─ .env.example
└─ README.md
```

Variabel lingkungan: `GEMINI_API_KEY`, `GEMINI_MODEL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Kunci rahasia tidak boleh masuk repo publik.

## 14. Data Demo (Sintetis)

- 1 usaha, 2 cabang, 20 produk, 3 vendor, 3 kurir.
- 90 hari transaksi.
- 3 produk dibuat hampir habis dalam 48 jam.
- 1 skenario kas kurang, 1 skenario vendor kosong.

## 15. Pengujian

- [ ] Rumus stok dan pajak, termasuk tepat di batas Rp500 juta.
- [ ] Kirim PO tanpa persetujuan ditolak.
- [ ] Draf diubah setelah disetujui ditolak.
- [ ] Klik "Setuju" dua kali hanya mengirim satu pesanan.
- [ ] Vendor kosong atau API gagal ditangani.
- [ ] Kuota AI habis: POS dan stok tetap jalan.
- [ ] Faktur berisi perintah palsu tidak dituruti.

## 16. Jadwal

| Tanggal | Target |
|---|---|
| 27 Des | Daftar tim, *setup* repo dan database |
| 28 Des | Skema, data sintetis, wawancara |
| 29 Des | POS dan stok |
| 30 Des | Rumus dan *tool* |
| 31 Des | Orkestrator agen |
| 1 Jan | Gerbang persetujuan |
| 2 Jan | Pajak dan dashboard, *deploy* |
| 3 Jan | Uji, lalu P1 kalau sempat |
| 4 Jan | **Batas pendaftaran**, proposal, bekukan fitur |
| 5 Jan | Poster, video, README |
| 6 Jan | Cek tautan, unggah jauh sebelum 23.59 WIB |

**Pembagian peran:** (1) frontend, (2) backend dan database, (3) agen dan *tool*, (4) proposal, poster, video, uji. Kalau anggota hanya 2, kerjakan P0 saja.

## 17. Skenario Video (maks. 3 menit, satu *take*)

| Waktu | Adegan |
|---|---|
| 0:00-0:20 | Masalah dan pengguna |
| 0:20-0:45 | Transaksi di POS, stok berkurang |
| 0:45-1:40 | Perintah ke agen, tampilkan tiap *tool call* |
| 1:40-2:20 | Kas kurang, agen menyesuaikan, pemilik menyetujui |
| 2:20-2:45 | Ringkasan pajak dan gerbang kedua |
| 2:45-3:00 | Hasil dan penutup |

## 18. Dampak dan Keberlanjutan

**Ukuran keberhasilan (diukur saat uji coba, jangan dikarang):**
- Waktu menyusun pesanan, manual dibanding agen.
- Jumlah stok habis per bulan.
- Selisih prediksi dengan penjualan nyata.
- Persentase usulan yang disetujui tanpa diubah.

**Roadmap:** API resmi vendor dan kurir, PPN, *omnichannel*, prediksi musiman.

## 19. Risiko

| Risiko | Penanganan |
|---|---|
| Cakupan terlalu besar | Kerjakan P0 dulu |
| Aturan pajak keliru | Verifikasi resmi, sebut "estimasi" |
| LLM salah angka | Hitung dengan kode |
| API AI gagal saat demo | Coba ulang, video cadangan |
| Dianggap POS biasa | Tonjolkan alur agen dan penyesuaian kas |

## 20. Kelengkapan Pengumpulan

- [ ] Proposal PDF: maks. 10 halaman isi, pustaka 1, lampiran 5; Times New Roman 12 (judul 14), spasi 1,5, margin 4-3-3-3 cm, *cover* dari templat.
- [ ] Lampiran 3-6 tangkapan layar aplikasi.
- [ ] Repo publik, README berisi 9 bagian sesuai panduan.
- [ ] URL aplikasi aktif dan akun demo, minimal sampai 19 Januari.
- [ ] Video 90 detik-3 menit, minimal 720p.
- [ ] Poster 1080 x 1350 dengan QR.
- [ ] Surat orisinalitas, **termasuk deklarasi pemakaian alat AI (dokumen ini disusun dengan bantuan Claude)**.

Logika inti harus dikerjakan anggota tim sendiri, dan semua anggota harus bisa menjelaskan kodenya saat tanya jawab. Cek ulang semua ketentuan pada panduan resmi.
