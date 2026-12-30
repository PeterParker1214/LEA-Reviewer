-- Run once in Supabase > SQL Editor. Safe to run twice.
alter table public.profiles add column if not exists pinned_badge text;
