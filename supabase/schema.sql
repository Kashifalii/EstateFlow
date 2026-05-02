-- EstateFlow (Supabase/Postgres) schema + RLS
-- Run in Supabase SQL editor (or migrations).

-- Extensions
create extension if not exists "uuid-ossp";

-- Roles enum
do $$ begin
  create type public.app_role as enum ('user', 'agent', 'admin');
exception
  when duplicate_object then null;
end $$;

-- Users table (domain-specific; auth.users is managed by Supabase Auth)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default uuid_generate_v4(),
  agent_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  price numeric(12,2) not null,
  currency text not null default 'USD',
  type text not null,
  bedrooms int,
  bathrooms int,
  area_sqft int,
  address_line1 text,
  city text not null,
  country text not null,
  lat double precision,
  lng double precision,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_status_created on public.properties (status, created_at desc);
create index if not exists idx_properties_city on public.properties (city);
create index if not exists idx_properties_type on public.properties (type);
create index if not exists idx_properties_price on public.properties (price);

create table if not exists public.property_images (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties (id) on delete cascade,
  path text not null,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_property_images_property on public.property_images (property_id);

create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  property_id uuid not null references public.properties (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, property_id)
);

create index if not exists idx_favorites_user on public.favorites (user_id, created_at desc);

create table if not exists public.inquiries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  agent_id uuid not null references auth.users (id) on delete cascade,
  property_id uuid not null references public.properties (id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_agent on public.inquiries (agent_id, created_at desc);
create index if not exists idx_inquiries_property on public.inquiries (property_id, created_at desc);

create table if not exists public.bookings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  agent_id uuid not null references auth.users (id) on delete cascade,
  property_id uuid not null references public.properties (id) on delete cascade,
  requested_at timestamptz not null,
  notes text,
  status text not null default 'requested',
  created_at timestamptz not null default now()
);

create index if not exists idx_bookings_agent on public.bookings (agent_id, created_at desc);
create index if not exists idx_bookings_user on public.bookings (user_id, created_at desc);

-- RLS helpers
create or replace function public.current_role()
returns public.app_role
language sql stable
as $$
  select coalesce((select role from public.profiles where user_id = auth.uid()), 'user'::public.app_role);
$$;

-- Enable RLS
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;
alter table public.bookings enable row level security;

-- Profiles policies
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
on public.profiles for select
using (user_id = auth.uid());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
on public.profiles for update
using (user_id = auth.uid());

-- Properties policies
drop policy if exists "properties read published" on public.properties;
create policy "properties read published"
on public.properties for select
using (status = 'published' or agent_id = auth.uid() or public.current_role() = 'admin');

drop policy if exists "properties insert agent_or_admin" on public.properties;
create policy "properties insert agent_or_admin"
on public.properties for insert
with check (auth.uid() = agent_id and (public.current_role() in ('agent','admin')));

drop policy if exists "properties update owner_or_admin" on public.properties;
create policy "properties update owner_or_admin"
on public.properties for update
using (agent_id = auth.uid() or public.current_role() = 'admin')
with check (agent_id = auth.uid() or public.current_role() = 'admin');

drop policy if exists "properties delete owner_or_admin" on public.properties;
create policy "properties delete owner_or_admin"
on public.properties for delete
using (agent_id = auth.uid() or public.current_role() = 'admin');

-- Property images policies
drop policy if exists "property_images read published" on public.property_images;
create policy "property_images read published"
on public.property_images for select
using (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and (p.status = 'published' or p.agent_id = auth.uid() or public.current_role() = 'admin')
  )
);

drop policy if exists "property_images write owner_or_admin" on public.property_images;
create policy "property_images write owner_or_admin"
on public.property_images for all
using (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and (p.agent_id = auth.uid() or public.current_role() = 'admin')
  )
)
with check (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and (p.agent_id = auth.uid() or public.current_role() = 'admin')
  )
);

-- Favorites policies
drop policy if exists "favorites read own" on public.favorites;
create policy "favorites read own"
on public.favorites for select
using (user_id = auth.uid());

drop policy if exists "favorites write own" on public.favorites;
create policy "favorites write own"
on public.favorites for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Inquiries policies
drop policy if exists "inquiries insert signed_in" on public.inquiries;
create policy "inquiries insert signed_in"
on public.inquiries for insert
with check (user_id = auth.uid());

drop policy if exists "inquiries read agent_or_user_or_admin" on public.inquiries;
create policy "inquiries read agent_or_user_or_admin"
on public.inquiries for select
using (user_id = auth.uid() or agent_id = auth.uid() or public.current_role() = 'admin');

-- Bookings policies
drop policy if exists "bookings insert signed_in" on public.bookings;
create policy "bookings insert signed_in"
on public.bookings for insert
with check (user_id = auth.uid());

drop policy if exists "bookings read relevant" on public.bookings;
create policy "bookings read relevant"
on public.bookings for select
using (user_id = auth.uid() or agent_id = auth.uid() or public.current_role() = 'admin');

-- Optional: trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

