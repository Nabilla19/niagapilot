-- Hapus foreign key constraint 'users_id_fkey' yang menghubungkan public.users ke auth.users 
-- agar kita bisa insert user dummy dengan bebas tanpa harus daftar di Supabase Auth!

alter table public.users drop constraint if exists users_id_fkey;

-- Masukkan data usaha & cabang
insert into public.businesses (id, nama, jenis_wp, saldo_kas, cadangan_minimum)
values ('33333333-3333-3333-3333-333333333333', 'NiagaPilot Demo Store', 'orang_pribadi', 250000000, 50000000)
on conflict (id) do nothing;

insert into public.branches (id, business_id, nama, alamat)
values 
  ('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', 'Pusat (Sudirman)', 'Jakarta Pusat'),
  ('55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 'Cabang (Melawai)', 'Jakarta Selatan')
on conflict (id) do nothing;

-- Masukkan user dummy owner dan cashier
insert into public.users (id, business_id, role)
values 
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'owner'),
  ('22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'cashier')
on conflict (id) do update set role = excluded.role;
