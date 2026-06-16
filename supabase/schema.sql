-- Schema Supabase untuk Janji Suci
-- Jalankan di Supabase Dashboard → SQL Editor

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.set_weddings_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists weddings_updated_at on public.weddings;
create trigger weddings_updated_at
  before update on public.weddings
  for each row execute function public.set_weddings_updated_at();

alter table public.weddings enable row level security;

drop policy if exists "weddings_select" on public.weddings;
create policy "weddings_select"
  on public.weddings for select
  using (true);

drop policy if exists "weddings_insert" on public.weddings;
create policy "weddings_insert"
  on public.weddings for insert
  with check (true);

drop policy if exists "weddings_update" on public.weddings;
create policy "weddings_update"
  on public.weddings for update
  using (true);

-- Aktifkan Realtime (jalankan jika belum ada di publication)
alter publication supabase_realtime add table public.weddings;
