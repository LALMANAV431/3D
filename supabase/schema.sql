-- ===========================================================================
-- TourFlow database schema
-- Apply with:  psql "$DATABASE_URL" -f supabase/schema.sql
-- Or paste into the Supabase SQL editor.
-- ===========================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles  (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text unique not null,
  full_name       text,
  avatar_url      text,
  plan            text not null default 'free' check (plan in ('free', 'pro', 'agency')),
  storage_used    bigint not null default 0,
  storage_limit   bigint not null default 1073741824, -- 1 GB
  tours_count     integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- tours
-- ---------------------------------------------------------------------------
create table if not exists public.tours (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  title               text not null,
  description         text,
  slug                text unique not null,
  splat_url           text not null default '',
  thumbnail_url       text,
  status              text not null default 'processing'
                        check (status in ('processing', 'ready', 'error')),
  visibility          text not null default 'private'
                        check (visibility in ('public', 'private', 'password')),
  password_hash       text,
  view_count          integer not null default 0,
  metadata            jsonb not null default '{}'::jsonb,
  processing_progress integer not null default 0,
  error_message       text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- rooms
-- ---------------------------------------------------------------------------
create table if not exists public.rooms (
  id            uuid primary key default uuid_generate_v4(),
  tour_id       uuid not null references public.tours (id) on delete cascade,
  name          text not null,
  description   text,
  position      jsonb,           -- {x, y, z}
  rotation      jsonb,           -- {x, y, z}
  thumbnail_url text,
  order_index   integer not null default 0,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- hotspots
-- ---------------------------------------------------------------------------
create table if not exists public.hotspots (
  id          uuid primary key default uuid_generate_v4(),
  tour_id     uuid not null references public.tours (id) on delete cascade,
  room_id     uuid references public.rooms (id) on delete cascade,
  title       text,
  description text,
  position    jsonb not null,
  type        text not null default 'info'
                check (type in ('info', 'link', 'video', 'image')),
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- analytics
-- ---------------------------------------------------------------------------
create table if not exists public.analytics (
  id          uuid primary key default uuid_generate_v4(),
  tour_id     uuid not null references public.tours (id) on delete cascade,
  event_type  text not null check (event_type in ('view', 'click', 'share', 'lead')),
  user_agent  text,
  ip_address  inet,
  country     text,
  city        text,
  device_type text check (device_type in ('mobile', 'desktop', 'tablet', 'vr')),
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_tours_user_id            on public.tours (user_id);
create index if not exists idx_tours_slug               on public.tours (slug);
create index if not exists idx_tours_status             on public.tours (status);
create index if not exists idx_tours_visibility         on public.tours (visibility);
create index if not exists idx_tours_created_at         on public.tours (created_at desc);
create index if not exists idx_rooms_tour_id            on public.rooms (tour_id);
create index if not exists idx_hotspots_tour_id         on public.hotspots (tour_id);
create index if not exists idx_hotspots_room_id         on public.hotspots (room_id);
create index if not exists idx_analytics_tour_id        on public.analytics (tour_id);
create index if not exists idx_analytics_created_at     on public.analytics (created_at desc);
create index if not exists idx_analytics_tour_event_day on public.analytics (tour_id, event_type, (created_at::date));

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tours_updated_at on public.tours;
create trigger trg_tours_updated_at
  before update on public.tours
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile when a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Maintain profiles.tours_count
-- ---------------------------------------------------------------------------
create or replace function public.bump_tours_count()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    update public.profiles set tours_count = tours_count + 1 where id = new.user_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.profiles set tours_count = greatest(tours_count - 1, 0) where id = old.user_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_tours_count_insert on public.tours;
create trigger trg_tours_count_insert
  after insert on public.tours
  for each row execute function public.bump_tours_count();

drop trigger if exists trg_tours_count_delete on public.tours;
create trigger trg_tours_count_delete
  after delete on public.tours
  for each row execute function public.bump_tours_count();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles  enable row level security;
alter table public.tours     enable row level security;
alter table public.rooms     enable row level security;
alter table public.hotspots  enable row level security;
alter table public.analytics enable row level security;

-- profiles -------------------------------------------------------------------
drop policy if exists "Profiles: select own" on public.profiles;
create policy "Profiles: select own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Profiles: update own" on public.profiles;
create policy "Profiles: update own"
  on public.profiles for update
  using (auth.uid() = id);

-- tours ----------------------------------------------------------------------
drop policy if exists "Tours: owners full access" on public.tours;
create policy "Tours: owners full access"
  on public.tours for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Tours: public are visible" on public.tours;
create policy "Tours: public are visible"
  on public.tours for select
  using (visibility = 'public');

-- rooms ----------------------------------------------------------------------
drop policy if exists "Rooms: owners full access" on public.rooms;
create policy "Rooms: owners full access"
  on public.rooms for all
  using (
    exists (
      select 1 from public.tours t
      where t.id = rooms.tour_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tours t
      where t.id = rooms.tour_id and t.user_id = auth.uid()
    )
  );

drop policy if exists "Rooms: visible on public tours" on public.rooms;
create policy "Rooms: visible on public tours"
  on public.rooms for select
  using (
    exists (
      select 1 from public.tours t
      where t.id = rooms.tour_id and t.visibility = 'public'
    )
  );

-- hotspots -------------------------------------------------------------------
drop policy if exists "Hotspots: owners full access" on public.hotspots;
create policy "Hotspots: owners full access"
  on public.hotspots for all
  using (
    exists (
      select 1 from public.tours t
      where t.id = hotspots.tour_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tours t
      where t.id = hotspots.tour_id and t.user_id = auth.uid()
    )
  );

drop policy if exists "Hotspots: visible on public tours" on public.hotspots;
create policy "Hotspots: visible on public tours"
  on public.hotspots for select
  using (
    exists (
      select 1 from public.tours t
      where t.id = hotspots.tour_id and t.visibility = 'public'
    )
  );

-- analytics ------------------------------------------------------------------
-- Anyone (including anon viewers) can record events for public tours.
drop policy if exists "Analytics: insert for public tours" on public.analytics;
create policy "Analytics: insert for public tours"
  on public.analytics for insert
  with check (
    exists (
      select 1 from public.tours t
      where t.id = analytics.tour_id and t.visibility = 'public'
    )
    or
    exists (
      select 1 from public.tours t
      where t.id = analytics.tour_id and t.user_id = auth.uid()
    )
  );

-- Owners can read analytics for their tours.
drop policy if exists "Analytics: owners read" on public.analytics;
create policy "Analytics: owners read"
  on public.analytics for select
  using (
    exists (
      select 1 from public.tours t
      where t.id = analytics.tour_id and t.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Storage bucket (run separately in Supabase Studio if desired)
-- ---------------------------------------------------------------------------
-- insert into storage.buckets (id, name, public)
-- values ('tours', 'tours', true)
-- on conflict (id) do nothing;
--
-- create policy "Tours bucket: authenticated upload"
--   on storage.objects for insert
--   to authenticated
--   with check (bucket_id = 'tours' and (storage.foldername(name))[1] = auth.uid()::text);
--
-- create policy "Tours bucket: public read"
--   on storage.objects for select
--   to public
--   using (bucket_id = 'tours');
