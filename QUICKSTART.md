# 🚀 Quick Start Guide - Setup dalam 10 Menit

## ✅ Yang Sudah Selesai
- ✅ Repository di-clone
- ✅ Dependencies terinstall (294 packages)
- ✅ File `.env.local` dibuat
- ✅ File `CONTRIBUTING.md` dibuat

## 🎯 Langkah Selanjutnya

### Step 1: Setup Supabase (5 menit)

1. **Buka Supabase Dashboard**
   - Pergi ke https://supabase.com
   - Login/Sign up (gratis)
   - Klik "New Project"
   
2. **Buat Project Baru**
   - Name: `niagapilot`
   - Database Password: (simpan baik-baik!)
   - Region: Southeast Asia (Singapore) - paling dekat
   - Klik "Create new project" (tunggu ~2 menit)

3. **Dapatkan API Keys**
   - Setelah project ready, klik Settings → API
   - Copy **Project URL** (contoh: https://xxx.supabase.co)
   - Copy **anon public** key
   - Copy **service_role** key (rahasia!)

4. **Update `.env.local`**
   ```bash
   # Edit file d:\FILE KULIAH\Lomba\niagapilot\.env.local
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJ...your-anon-key
   SUPABASE_SECRET_KEY=eyJ...your-service-role-key
   ```

5. **Setup Database Schema**
   - Di Supabase Dashboard, klik SQL Editor
   - Klik "New query"
   - Copy-paste seluruh isi file: `supabase/migrations/20261227000000_init_schema.sql`
   - Klik "Run" (atau Ctrl+Enter)
   - Harus muncul "Success. No rows returned"

6. **Seed Data Sintetis**
   ```bash
   cd "d:\FILE KULIAH\Lomba\niagapilot"
   npx tsx supabase/seed.ts
   ```
   
   Harus muncul:
   ```
   Usaha dibuat: xxx
   Cabang dibuat: 2
   ... dst
   ```

### Step 2: Setup Gemini AI (2 menit)

1. **Dapatkan API Key**
   - Buka https://aistudio.google.com/app/apikey
   - Login dengan Google Account
   - Klik "Create API Key"
   - Copy API key

2. **Update `.env.local`**
   ```bash
   GEMINI_API_KEY=AIza...your-key-here
   GEMINI_MODEL=gemini-1.5-flash
   ```

### Step 3: Jalankan Development Server (1 menit)

```bash
cd "d:\FILE KULIAH\Lomba\niagapilot"
npm run dev
```

Buka browser: http://localhost:3000

**Jika berhasil:** Anda akan melihat halaman home (mungkin masih halaman default Next.js)

### Step 4: Setup Git untuk Kontribusi (2 menit)

```bash
# Pastikan di directory project
cd "d:\FILE KULIAH\Lomba\niagapilot"

# Cek status
git status

# Jangan commit .env.local! (sudah di .gitignore)
# Commit file CONTRIBUTING.md dan QUICKSTART.md
git add CONTRIBUTING.md QUICKSTART.md
git commit -m "docs: tambah panduan kontribusi dan quick start"

# Buat branch untuk commit ini
git checkout -b docs/contributor-guide

# Push ke GitHub
git push -u origin docs/contributor-guide
```

Kemudian buat Pull Request di GitHub!

## 🎉 Setup Selesai!

Sekarang Anda siap untuk berkontribusi!

## 📋 Checklist Lengkap

- [ ] Supabase project dibuat
- [ ] Database schema di-setup
- [ ] Data seed berhasil
- [ ] Gemini API key didapat
- [ ] File `.env.local` diisi lengkap
- [ ] `npm run dev` berjalan tanpa error
- [ ] Browser bisa buka http://localhost:3000
- [ ] Sudah minta akses Collaborator ke Nabilla19
- [ ] Push pertama ke branch baru berhasil

## ⚠️ Troubleshooting

### Error: "Cannot find module '@supabase/...'"
```bash
npm install
```

### Error: Database connection failed
- Cek `.env.local`, pastikan URL dan keys benar
- Pastikan Supabase project sudah ready (tidak lagi "Setting up")

### Error: Gemini API
- Cek API key valid
- Pastikan quota belum habis (cek di AI Studio)

### Port 3000 sudah dipakai
```bash
# Gunakan port lain
npm run dev -- -p 3001
```

## 🎯 Target Hari Ini (29 Des): POS dan Stok

Setelah setup selesai, mulai develop fitur:

1. **Halaman POS** (`app/pos/page.tsx`)
   - Form input transaksi
   - Pilih cabang, produk, quantity
   - Submit → stok berkurang

2. **API Sales** (`app/api/sales/route.ts`)
   - POST /api/sales
   - Validasi dengan Zod
   - Insert ke database
   - Update stok otomatis

3. **Halaman Inventory** (`app/inventory/page.tsx`)
   - Tampilkan stok per cabang
   - Filter by cabang/produk
   - Highlight stok kritis

Lihat detail di `CONTRIBUTING.md` dan `NiagaPilot AI.md`

## 🚀 Mari Mulai Coding!

Good luck! 💪
