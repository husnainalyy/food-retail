-- MS Foods — optional team fields + profile photos
-- Run in Supabase SQL Editor after setup.sql

-- Distributors: contact & profile
alter table distributors add column if not exists phone text;
alter table distributors add column if not exists phone_secondary text;
alter table distributors add column if not exists email text;
alter table distributors add column if not exists address text;
alter table distributors add column if not exists city text;
alter table distributors add column if not exists contact_person text;
alter table distributors add column if not exists notes text;
alter table distributors add column if not exists photo_path text;

-- Staff (order bookers & salesmen): contact & profile
alter table staff add column if not exists phone text;
alter table staff add column if not exists phone_secondary text;
alter table staff add column if not exists email text;
alter table staff add column if not exists address text;
alter table staff add column if not exists city text;
alter table staff add column if not exists cnic text;
alter table staff add column if not exists emergency_contact text;
alter table staff add column if not exists emergency_phone text;
alter table staff add column if not exists notes text;
alter table staff add column if not exists photo_path text;
alter table staff add column if not exists former_distributor_name text;

create index if not exists distributors_city_idx on distributors(city);
create index if not exists staff_phone_idx on staff(phone);
