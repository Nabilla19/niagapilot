# NiagaPilot AI (frontend)

## Produk
Untuk pemilik ritel UMKM dengan 2 cabang atau lebih. Kasir mencatat penjualan, agen AI
menyiapkan pesanan restok (memilih supplier dan kurir, mengecek kas), pemilik menyetujui
sebelum pesanan dikirim, dan aplikasi menampilkan estimasi PPh Final UMKM.
Dua gerbang persetujuan: (1) belanja, (2) data pajak.

## Peran pengguna
- owner: semua halaman.
- cashier: hanya Kasir dan Stok. Tidak bisa menyetujui, melihat kas, atau pajak.
Pembatasan asli dilakukan server. Frontend hanya menyesuaikan tampilan.

## Batas kerja
- Sesi frontend: jangan buat backend, database, API route, atau logika agen.
  (Sesi backend memakai aturannya sendiri di pesan sesi dan docs/KONTRAK.md.)
- Kerjakan hanya yang diminta di sesi ini. Jangan mengubah halaman lain.
- Jangan menambah fitur, menu, halaman, atau library yang tidak diminta.
- Di luar cakupan: PPN, e-Faktur, integrasi marketplace/bank/kurir asli, pembayaran, chat AI.

## Anti mengarang
- Jangan mengarang endpoint, field, tipe, fungsi library, atau angka.
- Pakai hanya field di lib/types.ts dan fungsi di lib/api.ts. Kalau kurang, BERHENTI dan tanya.
- Kalau tidak yakin cara pakai library, cek versi di package.json dan dokumentasinya.
- Kalau instruksi kurang jelas atau bertentangan, tanya, jangan menebak.
- Jangan bilang "sudah diuji" kalau tidak benar-benar dijalankan.

## Cara bekerja tiap sesi
1. Sebelum menulis kode, sebutkan file yang akan dibuat atau diubah.
2. Sesudah selesai, jalankan `npm run build`.
3. Laporkan tiap butir "Selesai jika": SUDAH / BELUM / TIDAK BISA DICEK, dengan jujur.

## Data
- Halaman hanya mengambil data lewat lib/api.ts (dengan TanStack Query).
  Dilarang mengimpor lib/mock.ts dari halaman atau komponen.
- Tipe hanya dari lib/types.ts.
- Frontend tidak menghitung pajak, prediksi stok, status stok, atau pilihan supplier.
  Pengecualian: pratinjau total saat mengubah jumlah pesanan dan total keranjang kasir.
- Uang: Rp1.385.000 (id-ID, tanpa desimal). Desimal memakai koma. Zona waktu Asia/Jakarta.
- UI bahasa Indonesia yang baik. Istilah asing dimiringkan.
- Tidak ada kunci rahasia di frontend.

## Desain
Bersih dan padat informasi, seperti aplikasi keuangan.
- Font IBM Plex Sans (next/font), angka tabular.
- Variabel CSS di globals.css: --bg #ffffff, --ink #171a1f, --muted #656c76,
  --line #e6e8eb, --primary #17324d, --primary-ink #ffffff,
  --pending #8a5300, --danger #a12a1e, --ok #0f6b47. Komponen tidak menulis kode warna.
- Bagian dipisah garis 1px, bukan kartu berbayang. Radius 6px.
- Dilarang: gradien, emoji, ikon hiasan, pill berwarna, bayangan, animasi berlebihan.
- Status = titik kecil berwarna + teks (warna tidak boleh satu-satunya penanda).
- Uang rata kanan. Maksimal satu tombol utama per layar. Area sentuh minimal 44px.

## Responsif (wajib, HP dan laptop sama penting)
- Rancang dari HP. Uji di 360, 768, 1280, 1440px.
- Di bawah 1024px: navigasi bar bawah, 1 kolom, padding samping 20px, tombol utama
  menempel di atas navigasi.
- Mulai 1024px: sidebar kiri 220px, padding 32px, lebar konten maksimal 1200px,
  memakai tata letak laptop yang disebut di tiap sesi, bukan tampilan HP yang dilebarkan.
- Tanpa geser horizontal. Informasi penting tidak boleh disembunyikan di HP.
- Bisa dipakai dengan sentuh, mouse, dan keyboard. Tidak bergantung hover.

## Wajib di setiap halaman berdata
Memuat, kosong, gagal (dengan "Coba lagi"), berhasil. Tombol aksi nonaktif saat diproses.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
