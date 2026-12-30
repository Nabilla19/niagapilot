-- Jalankan query otomatis ini di SQL Editor Supabase.
-- Query ini akan mengambil user pertama dari auth.users dan menjadikannya owner, 
-- serta user kedua (jika ada) sebagai cashier secara otomatis!

insert into public.users (id, business_id, role)
select 
  id, 
  (select id from public.businesses limit 1) as business_id,
  case 
    when row_number() over (order by created_at) = 1 then 'owner'
    else 'cashier'
  end as role
from auth.users
on conflict (id) do update set role = excluded.role;
