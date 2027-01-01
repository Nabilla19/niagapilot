alter table vendors add column if not exists telepon text;
create table if not exists expenses (id uuid primary key default gen_random_uuid(),
  business_id uuid not null default get_my_business_id() references businesses,
  tanggal date not null default current_date, kategori text not null,
  jumlah bigint not null check (jumlah > 0), keterangan text);
alter table expenses enable row level security;
drop policy if exists owner_only on expenses;
create policy owner_only on expenses for all
  using (business_id = get_my_business_id() and is_owner());

alter table expenses add column if not exists po_id uuid unique references purchase_orders;
alter table tax_records add column if not exists kode_setor text, add column if not exists catatan text;

-- Pengeluaran otomatis mengurangi (atau mengembalikan) kas
create or replace function potong_kas() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('UPDATE','DELETE') then update businesses set saldo_kas = saldo_kas + old.jumlah where id = old.business_id; end if;
  if tg_op in ('INSERT','UPDATE') then update businesses set saldo_kas = saldo_kas - new.jumlah where id = new.business_id; end if;
  return null;
end $$;
drop trigger if exists kas_pengeluaran on expenses;
create trigger kas_pengeluaran after insert or update or delete on expenses for each row execute function potong_kas();

create or replace function advance_po(p_po uuid, p_to text)
returns void language plpgsql security definer set search_path = public as $$
declare po purchase_orders;
begin
  if not is_owner() then raise exception 'Hanya owner'; end if;
  select p.* into po from purchase_orders p join branches b on b.id = p.branch_id
    where p.id = p_po and b.business_id = get_my_business_id() for update of p;
  if po.id is null or not ((p_to = 'TERKIRIM' and po.status = 'DISETUJUI')
    or (p_to = 'DITERIMA' and po.status = 'TERKIRIM'))
  then raise exception 'Status pesanan tidak sesuai'; end if;
  update purchase_orders set status = p_to where id = p_po;
  if p_to = 'DITERIMA' then
    update inventory i set stok = i.stok + x.qty from po_items x
      where x.po_id = p_po and i.product_id = x.product_id and i.branch_id = po.branch_id;
    insert into expenses (business_id, kategori, jumlah, keterangan, po_id)
      values (get_my_business_id(), 'Restok barang', po.total, 'Pesanan ' || upper(left(p_po::text, 8)), p_po)
      on conflict (po_id) do nothing;
  end if;
end $$;

-- Catat pesanan yang sudah terlanjur diterima
insert into expenses (business_id, kategori, jumlah, keterangan, po_id)
  select b.business_id, 'Restok barang', p.total, 'Pesanan ' || upper(left(p.id::text, 8)), p.id
  from purchase_orders p join branches b on b.id = p.branch_id
  where p.status = 'DITERIMA'
  on conflict (po_id) do nothing;

-- Gerbang 2: persetujuan data pajak, kode setor SIMULASI
create or replace function save_tax(p_periode text, p_omzet bigint, p_kena bigint, p_pph bigint, p_setuju boolean, p_catatan text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_biz uuid := get_my_business_id(); v_id uuid; v_status text := case when p_setuju then 'FINAL' else 'DRAFT' end;
begin
  if not is_owner() then raise exception 'Hanya owner'; end if;
  select id into v_id from tax_records where business_id = v_biz and periode::text = p_periode limit 1;
  if v_id is null then
    insert into tax_records (business_id, periode, omzet, kena_pajak, pph, status)
      values (v_biz, p_periode, p_omzet, p_kena, p_pph, v_status) returning id into v_id;
  end if;
  update tax_records set omzet = p_omzet, kena_pajak = p_kena, pph = p_pph, status = v_status, catatan = p_catatan,
    kode_setor = case when p_setuju then 'SIMULASI-' || upper(left(md5(v_id::text || p_omzet), 10)) end where id = v_id;
  if p_setuju then
    insert into approvals (user_id, tipe, target_id, hash_isi, keputusan)
      values (auth.uid(), 'PAJAK', v_id, md5(p_omzet || ':' || p_pph), 'SETUJU') on conflict do nothing;
  end if;
end $$;
