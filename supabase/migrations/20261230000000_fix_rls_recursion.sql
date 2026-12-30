-- Tambahan migrasi perbaikan fungsi RLS get_my_business_id agar tidak infinite recursion / error saat query
create or replace function get_my_business_id() 
returns uuid as $$
  select business_id from public.users where id = auth.uid() limit 1;
$$ language sql stable security definer;

-- Perbarui policy users agar tidak terjadi infinite recursion policy pada auth check
drop policy if exists "Users can only access their business data" on public.users;
create policy "Users can only access their business data" on public.users 
  for all using (id = auth.uid() or business_id in (select business_id from public.users where id = auth.uid()));
