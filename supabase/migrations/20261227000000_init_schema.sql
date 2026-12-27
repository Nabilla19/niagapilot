-- 1. Businesses
create table businesses (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  jenis_wp text check (jenis_wp in ('orang_pribadi', 'pt_perorangan')) not null,
  saldo_kas bigint default 0,
  cadangan_minimum bigint default 0,
  created_at timestamptz default now()
);

-- 2. Users (Auth Link)
create table users (
  id uuid primary key references auth.users on delete cascade,
  business_id uuid references businesses on delete cascade not null,
  role text check (role in ('owner', 'cashier')) not null,
  created_at timestamptz default now()
);

-- 3. Branches
create table branches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses on delete cascade not null,
  nama text not null,
  alamat text,
  created_at timestamptz default now()
);

-- 4. Products
create table products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses on delete cascade not null,
  sku text not null,
  nama text not null,
  satuan text not null,
  berat int default 0, -- gram
  harga_jual bigint not null,
  created_at timestamptz default now(),
  unique(business_id, sku)
);

-- 5. Inventory
create table inventory (
  branch_id uuid references branches on delete cascade not null,
  product_id uuid references products on delete cascade not null,
  stok int default 0,
  reorder_point int default 0,
  primary key (branch_id, product_id)
);

-- 6. Sales
create table sales (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches on delete cascade not null,
  waktu timestamptz default now(),
  total bigint not null,
  created_at timestamptz default now()
);

-- 7. Sale Items
create table sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid references sales on delete cascade not null,
  product_id uuid references products on delete cascade not null,
  qty int not null,
  harga bigint not null
);

-- 8. Vendors
create table vendors (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses on delete cascade not null,
  nama text not null,
  lead_time_hari int default 1,
  created_at timestamptz default now()
);

-- 9. Vendor Products
create table vendor_products (
  vendor_id uuid references vendors on delete cascade not null,
  product_id uuid references products on delete cascade not null,
  harga bigint not null,
  min_order int default 1,
  primary key (vendor_id, product_id)
);

-- 10. Purchase Orders
create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches on delete cascade not null,
  vendor_id uuid references vendors on delete cascade not null,
  kurir text,
  ongkir bigint default 0,
  total bigint not null,
  status text check (status in ('DRAFT', 'MENUNGGU_PERSETUJUAN', 'DISETUJUI', 'TERKIRIM', 'DITERIMA', 'DITOLAK', 'KEDALUWARSA', 'GAGAL')) default 'DRAFT',
  hash_isi text,
  created_at timestamptz default now()
);

-- 11. PO Items
create table po_items (
  id uuid primary key default gen_random_uuid(),
  po_id uuid references purchase_orders on delete cascade not null,
  product_id uuid references products on delete cascade not null,
  qty int not null,
  harga bigint not null
);

-- 12. Scheduled Bills
create table scheduled_bills (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses on delete cascade not null,
  nama text not null,
  jumlah bigint not null,
  jatuh_tempo date not null,
  created_at timestamptz default now()
);

-- 13. Tax Records
create table tax_records (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses on delete cascade not null,
  periode text not null, -- format YYYY-MM
  omzet bigint default 0,
  kena_pajak bigint default 0,
  pph bigint default 0,
  status text check (status in ('ESTIMASI', 'FINAL', 'DIBAYAR')) default 'ESTIMASI',
  created_at timestamptz default now(),
  unique(business_id, periode)
);

-- Enable RLS
alter table businesses enable row level security;
alter table users enable row level security;
alter table branches enable row level security;
alter table products enable row level security;
alter table inventory enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table vendors enable row level security;
alter table vendor_products enable row level security;
alter table purchase_orders enable row level security;
alter table po_items enable row level security;
alter table scheduled_bills enable row level security;
alter table tax_records enable row level security;

-- RLS Policies (Simplified: Check business_id via users table)
-- Note: Requires a function to get current business_id or session metadata

create or replace function get_my_business_id() 
returns uuid as $$
  select business_id from users where id = auth.uid();
$$ language sql stable security definer;

-- Apply policies to all tables
create policy "Users can only access their business data" on businesses for all using (id = get_my_business_id());
create policy "Users can only access their business data" on users for all using (business_id = get_my_business_id());
create policy "Users can only access their business data" on branches for all using (business_id = get_my_business_id());
create policy "Users can only access their business data" on products for all using (business_id = get_my_business_id());
create policy "Users can only access their business data" on inventory for all using (branch_id in (select id from branches where business_id = get_my_business_id()));
create policy "Users can only access their business data" on sales for all using (branch_id in (select id from branches where business_id = get_my_business_id()));
create policy "Users can only access their business data" on sale_items for all using (sale_id in (select id from sales where branch_id in (select id from branches where business_id = get_my_business_id())));
create policy "Users can only access their business data" on vendors for all using (business_id = get_my_business_id());
create policy "Users can only access their business data" on vendor_products for all using (vendor_id in (select id from vendors where business_id = get_my_business_id()));
create policy "Users can only access their business data" on purchase_orders for all using (branch_id in (select id from branches where business_id = get_my_business_id()));
create policy "Users can only access their business data" on po_items for all using (po_id in (select id from purchase_orders where branch_id in (select id from branches where business_id = get_my_business_id())));
create policy "Users can only access their business data" on scheduled_bills for all using (business_id = get_my_business_id());
create policy "Users can only access their business data" on tax_records for all using (business_id = get_my_business_id());

-- Grant for service_role
grant all on all tables in schema public to service_role;
