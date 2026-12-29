# Panduan Kontribusi - NiagaPilot AI

Selamat datang kontributor! Dokumen ini berisi panduan untuk berkontribusi di project NiagaPilot AI.

## 📋 Prasyarat

- Node.js 18+ (Anda sudah punya v24.22.1 ✓)
- Git sudah terkonfigurasi (Irnnft / irfantoni2005@gmail.com ✓)
- Akun GitHub dengan akses sebagai Collaborator
- Akun Supabase (gratis)
- Gemini API Key (gratis)

## 🚀 Setup Awal (Sudah Selesai ✓)

1. ✅ Clone repository
2. ✅ Install dependencies (`npm install`)
3. ⏳ Setup environment variables
4. ⏳ Setup Supabase database
5. ⏳ Run development server

## 🔑 Setup Environment Variables

1. Copy file `.env.local` yang sudah dibuat
2. Dapatkan Supabase credentials:
   - Login ke https://supabase.com
   - Buka project atau buat baru
   - Settings → API
   - Copy **Project URL** dan **anon/public key**
   - Copy **service_role key** (hati-hati, ini secret!)
3. Dapatkan Gemini API Key:
   - Buka https://aistudio.google.com/app/apikey
   - Create API Key
4. Paste semua ke file `.env.local`

## 🗄️ Setup Database

```bash
# 1. Login ke Supabase CLI (opsional, bisa pakai dashboard)
npx supabase login

# 2. Link project (atau bisa manual lewat dashboard)
npx supabase link --project-ref your-project-ref

# 3. Push migration ke Supabase
npx supabase db push

# 4. Seed data sintetis
npx tsx supabase/seed.ts
```

**Alternatif: Setup Manual via Dashboard**
1. Login ke Supabase Dashboard
2. SQL Editor → New Query
3. Copy paste isi file `supabase/migrations/20261227000000_init_schema.sql`
4. Run Query
5. Jalankan seed: `npx tsx supabase/seed.ts`

## 🛠️ Development Workflow

### 1. Selalu Update Sebelum Mulai Kerja
```bash
cd "d:\FILE KULIAH\Lomba\niagapilot"
git pull origin main
```

### 2. Buat Branch Baru untuk Fitur
```bash
# Format: tipe/deskripsi-singkat
git checkout -b feat/pos-transaction-form
git checkout -b fix/inventory-calculation
git checkout -b docs/api-documentation
```

**Tipe branch:**
- `feat/` - Fitur baru
- `fix/` - Bug fix
- `docs/` - Dokumentasi
- `refactor/` - Refactoring kode
- `test/` - Menambah tests

### 3. Development
```bash
# Jalankan dev server
npm run dev

# Buka http://localhost:3000
```

### 4. Commit Changes
```bash
# Lihat file yang berubah
git status

# Add files
git add app/pos/page.tsx
git add components/TransactionForm.tsx
# atau git add . (untuk semua)

# Commit dengan pesan yang jelas
git commit -m "feat: tambah form transaksi POS"
git commit -m "fix: perbaiki perhitungan stok"
git commit -m "docs: update API documentation"
```

**Format commit message:**
- `feat:` - Fitur baru
- `fix:` - Bug fix  
- `docs:` - Perubahan dokumentasi
- `style:` - Format kode (tidak mengubah logic)
- `refactor:` - Refactoring
- `test:` - Menambah test
- `chore:` - Update dependencies, config, dll

### 5. Push ke GitHub
```bash
# Push branch baru (pertama kali)
git push -u origin feat/pos-transaction-form

# Push selanjutnya
git push
```

### 6. Buat Pull Request
1. Buka https://github.com/Nabilla19/niagapilot
2. Klik "Compare & pull request" (muncul otomatis setelah push)
3. Isi judul dan deskripsi:
   ```
   Judul: [FEAT] Tambah Form Transaksi POS
   
   Deskripsi:
   - Tambah halaman /pos untuk input transaksi
   - Validasi input dengan Zod
   - Stok otomatis berkurang setelah transaksi
   - Sudah ditest manual
   
   Closes #issue-number (jika ada)
   ```
4. Request review dari Nabilla19
5. Tunggu approval dan merge

### 7. Setelah Merged
```bash
# Balik ke main
git checkout main

# Update main
git pull origin main

# Hapus branch lokal (opsional)
git branch -d feat/pos-transaction-form
```

## 📁 Struktur Project

```
niagapilot/
├─ app/              # Next.js App Router
│  ├─ api/           # API Routes
│  ├─ dashboard/     # Dashboard pages
│  ├─ pos/           # POS pages
│  └─ ...
├─ components/       # React components
├─ lib/              # Library & utilities
│  ├─ agent/         # AI Agent logic
│  ├─ tools/         # Agent tools
│  ├─ domain/        # Business logic (stok, pajak, kas)
│  └─ approval/      # Approval system
├─ supabase/         # Database
│  ├─ migrations/    # SQL migrations
│  └─ seed.ts        # Seed data
├─ utils/            # Utilities
│  └─ supabase/      # Supabase helpers
└─ tests/            # Tests
```

## 🎯 Prioritas Fitur (Hari ini: 29 Des)

**Target Hari Ini: POS dan Stok** ✅

- [ ] Halaman POS untuk input transaksi
- [ ] Form impor CSV transaksi
- [ ] Halaman inventory/stok per cabang
- [ ] Stok otomatis berkurang saat transaksi
- [ ] API endpoint: POST /api/sales
- [ ] API endpoint: POST /api/sales/import
- [ ] API endpoint: GET /api/inventory

Lihat `NiagaPilot AI.md` section 16 untuk jadwal lengkap.

## ✅ Coding Standards

### TypeScript
- Gunakan TypeScript strict mode
- Type semua function parameters dan return values
- Hindari `any`, gunakan proper types

### React/Next.js
- Gunakan Server Components by default
- Client Components hanya jika perlu interactivity
- Use Next.js conventions (file-based routing)

### Styling
- Gunakan Tailwind CSS
- Follow existing class patterns
- Mobile-first responsive design

### Naming
- Components: PascalCase (`TransactionForm.tsx`)
- Files: kebab-case (`create-transaction.ts`)
- Variables/functions: camelCase (`getStockLevel`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)

### Database
- Semua query pakai Supabase client
- Gunakan RLS policies (sudah setup)
- Validasi input dengan Zod

## 🐛 Debugging

```bash
# Lihat logs development
npm run dev

# Check TypeScript errors
npx tsc --noEmit

# Run linter
npm run lint
```

## 🆘 Butuh Bantuan?

1. Cek dokumentasi di `NiagaPilot AI.md`
2. Lihat README.md untuk overview
3. Tanya ke team di group chat
4. Create issue di GitHub untuk bug/feature request

## 📞 Kontak Team

- **Nabilla19** - Project Owner (GitHub: @Nabilla19)
- **Irnnft** - Contributor (GitHub: @Irnnft, Email: irfantoni2005@gmail.com)

---

**Semangat coding! 🚀**
Target lomba: 6 Jan 2026 pukul 23.59 WIB
