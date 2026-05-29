-- MS Foods — staff keep former distributor name when distributor is deleted
-- Run in Supabase SQL Editor after team-extensions.sql

alter table staff add column if not exists former_distributor_name text;
