-- MS Foods — assign specific OB / salesman to each shop
-- Run in Supabase SQL Editor after setup.sql

create table if not exists shop_staff (
  shop_id uuid not null references shops(id) on delete cascade,
  staff_id uuid not null references staff(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (shop_id, staff_id)
);

create index if not exists shop_staff_staff_id_idx on shop_staff(staff_id);

create table if not exists shop_staff_history (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  staff_id uuid references staff(id) on delete set null,
  staff_name text not null,
  staff_role text not null,
  event text not null check (event in ('assigned', 'removed')),
  recorded_at timestamptz default now()
);

create index if not exists shop_staff_history_shop_id_idx on shop_staff_history(shop_id);

alter table shop_staff enable row level security;
alter table shop_staff_history enable row level security;

drop policy if exists "auth_all" on shop_staff;
drop policy if exists "auth_all" on shop_staff_history;

create policy "auth_all" on shop_staff for all using (auth.role() = 'authenticated');
create policy "auth_all" on shop_staff_history for all using (auth.role() = 'authenticated');
