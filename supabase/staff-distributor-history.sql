-- MS Foods — track when staff move between distributors (affects shop OB/SM coverage)
-- Run in Supabase SQL Editor after setup.sql

create table if not exists staff_distributor_history (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid references staff(id) on delete cascade,
  distributor_id uuid references distributors(id) on delete set null,
  distributor_name text,
  staff_name text not null,
  staff_role text not null,
  assigned_at timestamptz default now(),
  removed_at timestamptz
);

create index if not exists staff_dist_hist_staff_idx on staff_distributor_history(staff_id);
create index if not exists staff_dist_hist_distributor_idx on staff_distributor_history(distributor_id);

create or replace function log_staff_distributor_change()
returns trigger as $$
begin
  if OLD.distributor_id is distinct from NEW.distributor_id then
    update staff_distributor_history
    set removed_at = now()
    where staff_id = NEW.id and removed_at is null;

    if NEW.distributor_id is not null then
      insert into staff_distributor_history (staff_id, distributor_id, distributor_name, staff_name, staff_role)
      select NEW.id, NEW.distributor_id, d.name, NEW.name, NEW.role
      from distributors d where d.id = NEW.distributor_id;
    end if;
  end if;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists staff_distributor_change_trigger on staff;
create trigger staff_distributor_change_trigger
after update on staff
for each row execute function log_staff_distributor_change();

create or replace function log_initial_staff_distributor()
returns trigger as $$
begin
  if NEW.distributor_id is not null then
    insert into staff_distributor_history (staff_id, distributor_id, distributor_name, staff_name, staff_role)
    select NEW.id, NEW.distributor_id, d.name, NEW.name, NEW.role
    from distributors d where d.id = NEW.distributor_id;
  end if;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists staff_initial_distributor_trigger on staff;
create trigger staff_initial_distributor_trigger
after insert on staff
for each row execute function log_initial_staff_distributor();

alter table staff_distributor_history enable row level security;
drop policy if exists "auth_all" on staff_distributor_history;
create policy "auth_all" on staff_distributor_history for all using (auth.role() = 'authenticated');
