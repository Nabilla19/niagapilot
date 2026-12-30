-- Masukkan user owner ke public.users
-- Ganti '<USER_UUID_DARI_AUTH_USERS>' dengan ID asli dari auth.users setelah register/signup di app
-- Atau gunakan SQL Editor Supabase untuk insert langsung

-- Contoh:
-- 1. Daftar dulu lewat halaman /login aplikasi
-- 2. Cek UUID-mu di Authentication > Users Supabase Dashboard
-- 3. Jalankan query ini di SQL Editor Supabase:

insert into public.users (id, business_id, role)
values 
  ('<USER_UUID_DARI_AUTH_USERS>', (select id from public.businesses limit 1), 'owner');
