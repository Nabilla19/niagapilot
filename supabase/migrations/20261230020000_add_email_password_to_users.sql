-- Migrasi SQL untuk menambahkan kolom email dan password langsung ke tabel public.users
-- Jalankan ini di SQL Editor Supabase Dashboard Anda:

alter table public.users add column if not exists email text unique;
alter table public.users add column if not exists password text;

-- Hapus foreign key constraint ke auth.users jika ada agar tabel users berdiri sendiri
alter table public.users drop constraint if exists users_id_fkey;

-- Masukkan data akun demo (owner & cashier) langsung ke tabel public.users dengan email dan password
insert into public.users (id, business_id, role, email, password)
values 
  ('11111111-1111-1111-1111-111111111111', (select id from businesses limit 1), 'owner', 'owner@demo.test', 'demo1234'),
  ('22222222-2222-2222-2222-222222222222', (select id from businesses limit 1), 'cashier', 'cashier@demo.test', 'demo1234')
on conflict (id) do update set email = excluded.email, password = excluded.password;
