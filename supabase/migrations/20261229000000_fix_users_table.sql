-- Jalankan script ini di SQL Editor Supabase untuk membuat tabel users (jika belum ada) dan menambahkan kolom role
create table if not exists public.users (
  id uuid primary key references auth.users on delete cascade,
  business_id uuid references businesses on delete cascade not null,
  role text check (role in ('owner', 'cashier')) not null,
  created_at timestamptz default now()
);

-- Pastikan RLS aktif
alter table public.users enable row level security;

-- Hapus policy lama jika ada, lalu buat baru
drop policy if exists "Users can only access their business data" on public.users;
create policy "Users can only access their business data" on public.users for all using (business_id = get_my_business_id() or id = auth.uid());

-- Tambah grant
grant all on public.users to service_role;
grant select, insert, update on public.users to authenticated;
