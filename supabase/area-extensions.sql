-- MS Foods — optional area & sub-area fields
-- Run in Supabase SQL Editor after setup.sql

alter table areas add column if not exists code text;
alter table areas add column if not exists city text;
alter table areas add column if not exists region text;
alter table areas add column if not exists description text;
alter table areas add column if not exists notes text;

alter table sub_areas add column if not exists description text;
alter table sub_areas add column if not exists landmark text;
alter table sub_areas add column if not exists notes text;

create index if not exists areas_city_idx on areas(city);
create index if not exists areas_region_idx on areas(region);
