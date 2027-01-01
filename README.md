# NiagaPilot AI

Autonomous Retail POS, Tax Compliance & Smart Logistics Orchestrator built for Tech League 2026.

## 1. Project Header
- **Project Name:** NiagaPilot AI
- **Category:** Software Development (Tech League 2026)
- **Theme:** Agentic Era: Human-AI Collaboration in the Digital Economy

## 2. Key Features
- **Kasir dan stok:** transaksi dengan jumlah yang bisa diketik, stok berkurang otomatis, status Aman / Menipis / Kritis, tambah stok dan barang baru.
- **Agen restok (Gemini function calling):** membaca stok, penawaran pemasok, dan kas, lalu membuat draf PO. Jumlah dan harga dihitung database.
- **Human-in-the-loop:** PO harus disetujui owner. Agen tidak punya tool untuk menyetujui.
- **Alur pesanan:** Menunggu → Disetujui → Dikirim (WhatsApp, manual) → Diterima.
- **Keuangan:** riwayat pemasukan dan pengeluaran beserta keterangan.
- **Pajak:** estimasi PPh Final UMKM 0,5% dan pencatatan pembayarannya.

### Batasan saat ini
- Ongkir tetap (simulasi), belum membandingkan kurir.
- Jumlah pesan memakai rumus sederhana (2 x reorder point - stok, minimal sesuai vendor).
- Kas belum dikurangi cadangan pajak, dan penjualan belum menambah saldo kas.
- Ubah jumlah PO, impor CSV, dan pelacakan kiriman belum tersedia.
- Barang baru belum memiliki harga pemasok, sehingga belum bisa dipesan agen.
- Setoran pajak asli tetap dilakukan lewat DJP.

## 3. Tech Stack
- **Frontend / Backend:** Next.js (App Router) + TypeScript, Tailwind CSS
- **Database / Auth:** Supabase (PostgreSQL) with Row Level Security (RLS)
- **Deployment:** Vercel

## 4. System Prerequisites
- Node.js 18+ installed
- Supabase account & project

## 5. Environment Variables
Copy `.env.example` to `.env.local` and configure:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-secret-key
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.6-flash
```

## 6. Getting Started
1. Clone the repository & install dependencies:
   ```bash
   npm install
   ```
2. Run database migration on Supabase:
   ```bash
   npx supabase db push
   ```
3. Run database seed:
   ```bash
   npx tsx supabase/seed.ts
   ```
4. Start development server:
   ```bash
   npm run dev
   ```

## 7. Usage Example
1. Login sebagai owner, buka Dashboard, jalankan agen.
2. Buka Persetujuan, setujui draf PO.
3. Kirim pesanan via WhatsApp, lalu klik "Pesan sudah saya kirim".
4. Saat barang sampai, klik "Barang diterima".
5. Cek stok dan menu Keuangan.

## 8. Demo Credentials
- **Owner Account:** owner@niagapilot.ai / demo12345
- **Cashier Account:** cashier@niagapilot.ai / demo12345

## 9. License & Acknowledgments
Built by Team NiagaPilot for Tech League 2026. Powered by Next.js, Supabase, and Gemini. Sebagian kode dan dokumentasi dibuat dengan bantuan AI (Claude).
