create table if not exists expense_presets (id uuid primary key default gen_random_uuid(),
  business_id uuid not null default get_my_business_id() references businesses,
  nama text not null, jumlah bigint not null check (jumlah > 0), unique (business_id, nama));
alter table expense_presets enable row level security;
drop policy if exists owner_only on expense_presets;
create policy owner_only on expense_presets for all using (business_id = get_my_business_id() and is_owner());

create or replace function add_stock(p_branch uuid, p_product uuid, p_qty int, p_harga bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_biz uuid := get_my_business_id(); v_nama text;
begin
  if not is_owner() then raise exception 'Hanya owner'; end if;
  if coalesce(p_qty, 0) <= 0 or coalesce(p_harga, -1) < 0 then raise exception 'Jumlah atau harga tidak valid'; end if;
  select nama into v_nama from products where id = p_product and business_id = v_biz;
  if v_nama is null or not exists (select 1 from branches where id = p_branch and business_id = v_biz)
  then raise exception 'Barang atau cabang tidak valid'; end if;
  update inventory set stok = stok + p_qty where branch_id = p_branch and product_id = p_product;
  if not found then insert into inventory (branch_id, product_id, stok, reorder_point) values (p_branch, p_product, p_qty, 10); end if;
  if p_harga > 0 then
    insert into expenses (business_id, kategori, jumlah, keterangan) values (v_biz, 'Restok barang', p_qty * p_harga, v_nama || ' x ' || p_qty);
  end if;
end $$;

create or replace function new_product(p_branch uuid, p_nama text, p_sku text, p_jual bigint, p_batas int, p_qty int, p_beli bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_biz uuid := get_my_business_id(); v_id uuid;
begin
  if not is_owner() then raise exception 'Hanya owner'; end if;
  if trim(p_nama) = '' or trim(p_sku) = '' or coalesce(p_jual, 0) <= 0 then raise exception 'Lengkapi nama, kode, dan harga jual'; end if;
  if exists (select 1 from products where business_id = v_biz and sku = p_sku) then raise exception 'Kode barang sudah dipakai'; end if;
  insert into products (business_id, sku, nama, satuan, berat, harga_jual)
    values (v_biz, p_sku, p_nama, 'pcs', 0, p_jual) returning id into v_id;
  insert into inventory (branch_id, product_id, stok, reorder_point)
    select id, v_id, 0, p_batas from branches where business_id = v_biz;
  perform add_stock(p_branch, v_id, p_qty, p_beli);
end $$;
