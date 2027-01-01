create table agent_runs (id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses, tujuan text not null,
  status text not null default 'BERJALAN', created_at timestamptz default now());
create table agent_steps (run_id uuid references agent_runs on delete cascade, urutan int,
  tool text, input jsonb, output jsonb, durasi int, primary key (run_id, urutan));
create table approvals (id uuid primary key default gen_random_uuid(), user_id uuid not null references users,
  tipe text not null, target_id uuid not null, hash_isi text not null, keputusan text not null,
  dipakai_pada timestamptz default now(), unique (tipe, target_id, hash_isi));
alter table purchase_orders add column if not exists version int not null default 1,
  add column if not exists agent_run_id uuid references agent_runs,
  add column if not exists reject_reason text;

alter table agent_runs enable row level security;
alter table agent_steps enable row level security;
alter table approvals enable row level security;
create policy own on agent_runs for all using (business_id = get_my_business_id());
create policy own on agent_steps for all using (run_id in (select id from agent_runs));
-- approvals hanya bisa dibaca; ditulis lewat decide_po
create policy baca on approvals for select using (user_id in (select id from users));

create or replace function is_owner() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from users where id = auth.uid() and role = 'owner') $$;

-- Jumlah dan harga dihitung database, bukan oleh AI
create or replace function create_po_draft(p_branch uuid, p_vendor uuid, p_products uuid[], p_run uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_po uuid; v_biz uuid := get_my_business_id(); v_ongkir bigint := 25000; v_total bigint;
begin
  if not is_owner() then raise exception 'Hanya owner'; end if;
  if not exists (select 1 from branches where id = p_branch and business_id = v_biz)
     or not exists (select 1 from vendors where id = p_vendor and business_id = v_biz)
  then raise exception 'Cabang atau vendor tidak valid'; end if;
  insert into purchase_orders (branch_id, vendor_id, kurir, ongkir, total, status, agent_run_id)
    values (p_branch, p_vendor, 'Kurir tiruan', v_ongkir, 0, 'MENUNGGU_PERSETUJUAN', p_run) returning id into v_po;
  insert into po_items (po_id, product_id, qty, harga)
    select v_po, i.product_id, greatest(i.reorder_point * 2 - i.stok, vp.min_order), vp.harga
    from inventory i join vendor_products vp on vp.product_id = i.product_id and vp.vendor_id = p_vendor
    where i.branch_id = p_branch and i.product_id = any(p_products) and i.stok <= i.reorder_point;
  if not found then raise exception 'Tidak ada barang yang bisa dipesan'; end if;
  select sum(qty * harga) + v_ongkir into v_total from po_items where po_id = v_po;
  update purchase_orders set total = v_total,
    hash_isi = (select md5(string_agg(product_id::text || qty || harga, ',' order by product_id)) from po_items where po_id = v_po)
    where id = v_po;
  return v_po;
end $$;

create or replace function decide_po(p_po uuid, p_version int, p_setuju boolean, p_alasan text default null)
returns void language plpgsql security definer set search_path = public as $$
declare po purchase_orders; v_hash text;
begin
  if not is_owner() then raise exception 'Hanya owner'; end if;
  select p.* into po from purchase_orders p join branches b on b.id = p.branch_id
    where p.id = p_po and b.business_id = get_my_business_id() for update of p;
  if po.id is null then raise exception 'Pesanan tidak ditemukan'; end if;
  if po.status <> 'MENUNGGU_PERSETUJUAN' or po.version <> p_version then raise exception 'Pesanan sudah berubah'; end if;
  select md5(string_agg(product_id::text || qty || harga, ',' order by product_id)) into v_hash from po_items where po_id = p_po;
  if v_hash is distinct from po.hash_isi then raise exception 'Isi pesanan berubah'; end if;
  insert into approvals (user_id, tipe, target_id, hash_isi, keputusan)
    values (auth.uid(), 'PO', p_po, v_hash, case when p_setuju then 'SETUJU' else 'TOLAK' end);
  update purchase_orders set status = case when p_setuju then 'DISETUJUI' else 'DITOLAK' end,
    reject_reason = p_alasan where id = p_po;
end $$;

-- Status lanjutan tidak bisa dicapai tanpa persetujuan
create or replace function cek_persetujuan() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status in ('DISETUJUI','TERKIRIM','DITERIMA') and not exists
    (select 1 from approvals where target_id = new.id and keputusan = 'SETUJU' and hash_isi = new.hash_isi)
  then raise exception 'Belum disetujui'; end if;
  return new;
end $$;
create trigger wajib_setuju before insert or update on purchase_orders for each row execute function cek_persetujuan();
