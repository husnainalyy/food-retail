-- MS Foods — run entire file in Supabase Dashboard → SQL Editor
-- Project: imgxfkwnqoyhazzvethv (or your project ref)

-- =============================================================================
-- 1. TABLES
-- =============================================================================

create table if not exists areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table if not exists sub_areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area_id uuid references areas(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists distributors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null check (role in ('OB', 'SM', 'Both')),
  distributor_id uuid references distributors(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists shops (
  id uuid primary key default gen_random_uuid(),
  name text,
  shopkeeper_name text,
  phone text,
  category text check (category in ('A', 'A+', 'B', 'B+')),
  address text,
  lat numeric(10, 7),
  lng numeric(10, 7),
  hint text,
  area_id uuid references areas(id) on delete set null,
  sub_area_id uuid references sub_areas(id) on delete set null,
  distributor_id uuid references distributors(id) on delete set null,
  is_main_point boolean default false,
  created_at timestamptz default now()
);

create table if not exists shop_distributor_history (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade,
  distributor_id uuid references distributors(id) on delete set null,
  distributor_name text,
  assigned_at timestamptz default now(),
  removed_at timestamptz
);

create table if not exists shop_photos (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade,
  storage_path text not null,
  uploaded_at timestamptz default now()
);

-- =============================================================================
-- 2. INDEXES
-- =============================================================================

create index if not exists shops_area_id_idx on shops(area_id);
create index if not exists shops_sub_area_id_idx on shops(sub_area_id);
create index if not exists shops_distributor_id_idx on shops(distributor_id);
create index if not exists staff_distributor_id_idx on staff(distributor_id);
create index if not exists shop_distributor_history_shop_id_idx on shop_distributor_history(shop_id);
create index if not exists shop_photos_shop_id_idx on shop_photos(shop_id);

-- =============================================================================
-- 3. DISTRIBUTOR HISTORY TRIGGERS
-- =============================================================================

create or replace function log_distributor_change()
returns trigger as $$
begin
  if OLD.distributor_id is distinct from NEW.distributor_id then
    update shop_distributor_history
    set removed_at = now()
    where shop_id = NEW.id and removed_at is null;

    if NEW.distributor_id is not null then
      insert into shop_distributor_history (shop_id, distributor_id, distributor_name)
      select NEW.id, NEW.distributor_id, d.name
      from distributors d where d.id = NEW.distributor_id;
    end if;
  end if;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists shop_distributor_change_trigger on shops;
create trigger shop_distributor_change_trigger
after update on shops
for each row execute function log_distributor_change();

create or replace function log_initial_distributor()
returns trigger as $$
begin
  if NEW.distributor_id is not null then
    insert into shop_distributor_history (shop_id, distributor_id, distributor_name)
    select NEW.id, NEW.distributor_id, d.name
    from distributors d where d.id = NEW.distributor_id;
  end if;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists shop_initial_distributor_trigger on shops;
create trigger shop_initial_distributor_trigger
after insert on shops
for each row execute function log_initial_distributor();

-- =============================================================================
-- 4. ROW LEVEL SECURITY (tables)
-- =============================================================================

alter table areas enable row level security;
alter table sub_areas enable row level security;
alter table distributors enable row level security;
alter table staff enable row level security;
alter table shops enable row level security;
alter table shop_distributor_history enable row level security;
alter table shop_photos enable row level security;

drop policy if exists "auth_all" on areas;
drop policy if exists "auth_all" on sub_areas;
drop policy if exists "auth_all" on distributors;
drop policy if exists "auth_all" on staff;
drop policy if exists "auth_all" on shops;
drop policy if exists "auth_all" on shop_distributor_history;
drop policy if exists "auth_all" on shop_photos;

create policy "auth_all" on areas for all using (auth.role() = 'authenticated');
create policy "auth_all" on sub_areas for all using (auth.role() = 'authenticated');
create policy "auth_all" on distributors for all using (auth.role() = 'authenticated');
create policy "auth_all" on staff for all using (auth.role() = 'authenticated');
create policy "auth_all" on shops for all using (auth.role() = 'authenticated');
create policy "auth_all" on shop_distributor_history for all using (auth.role() = 'authenticated');
create policy "auth_all" on shop_photos for all using (auth.role() = 'authenticated');
