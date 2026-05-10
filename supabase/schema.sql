-- BeachCheck La Ceiba Supabase schema
--
-- How to run:
-- 1. Open your Supabase project dashboard.
-- 2. Go to SQL Editor.
-- 3. Paste this entire file into a new query.
-- 4. Click Run.
--
-- This creates the MVP database tables, enables Row Level Security, adds
-- public read policies, allows anonymous/public report inserts, and seeds
-- the initial La Ceiba beach list.

create extension if not exists pgcrypto;

create table if not exists public.beaches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  location text,
  lat numeric(9, 6),
  lng numeric(9, 6),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.beach_conditions (
  id uuid primary key default gen_random_uuid(),
  beach_id uuid not null references public.beaches(id) on delete cascade,
  status text not null check (status in ('Excelente', 'Regular', 'Evitar')),
  score integer not null check (score >= 0 and score <= 100),
  wave_height numeric(5, 2),
  wave_period numeric(5, 2),
  wind_speed numeric(6, 2),
  precipitation numeric(6, 2),
  water_temp numeric(5, 2),
  uv_index numeric(4, 1),
  visibility numeric(6, 2),
  reasons text[] not null default '{}',
  source text not null default 'weather',
  observed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.beach_conditions
add column if not exists wave_period numeric(5, 2);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  beach_id uuid not null references public.beaches(id) on delete cascade,
  rating integer check (rating >= 1 and rating <= 5),
  water_quality text not null,
  wave_condition text not null,
  crowd_level text not null,
  tags text[] not null default '{}',
  comment text,
  created_at timestamptz not null default now()
);

create index if not exists beaches_slug_idx on public.beaches(slug);
create index if not exists beach_conditions_beach_id_idx on public.beach_conditions(beach_id);
create unique index if not exists beach_conditions_beach_id_unique_idx on public.beach_conditions(beach_id);
create index if not exists beach_conditions_observed_at_idx on public.beach_conditions(observed_at desc);
create index if not exists reports_beach_id_idx on public.reports(beach_id);
create index if not exists reports_created_at_idx on public.reports(created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_beaches_updated_at on public.beaches;
create trigger set_beaches_updated_at
before update on public.beaches
for each row
execute function public.set_updated_at();

drop trigger if exists set_beach_conditions_updated_at on public.beach_conditions;
create trigger set_beach_conditions_updated_at
before update on public.beach_conditions
for each row
execute function public.set_updated_at();

alter table public.beaches enable row level security;
alter table public.beach_conditions enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Public can read active beaches" on public.beaches;
create policy "Public can read active beaches"
on public.beaches
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Public can read beach conditions" on public.beach_conditions;
create policy "Public can read beach conditions"
on public.beach_conditions
for select
to anon, authenticated
using (true);

drop policy if exists "Public can read reports" on public.reports;
create policy "Public can read reports"
on public.reports
for select
to anon, authenticated
using (true);

drop policy if exists "Public can insert reports" on public.reports;
create policy "Public can insert reports"
on public.reports
for insert
to anon, authenticated
with check (true);

insert into public.beaches (name, slug, location, lat, lng)
values
  ('Playa Miramar', 'playa-miramar', 'Centro costero, La Ceiba', 15.788900, -86.793900),
  ('Playa La Barra', 'playa-la-barra', 'Desembocadura del Rio Cangrejal', 15.795600, -86.777700),
  ('Sambo Creek', 'sambo-creek', 'Costa este de La Ceiba', 15.816300, -86.675400),
  ('Playa Perú', 'playa-peru', 'Sector oeste de La Ceiba', 15.787300, -86.812300),
  ('Playa El Porvenir', 'playa-el-porvenir', 'El Porvenir, Atlantida', 15.752500, -86.934600),
  ('Cangrejal River Mouth', 'cangrejal-river-mouth', 'Boca del Rio Cangrejal', 15.798000, -86.776200)
on conflict (slug) do update
set
  name = excluded.name,
  location = excluded.location,
  lat = excluded.lat,
  lng = excluded.lng,
  is_active = true,
  updated_at = now();
