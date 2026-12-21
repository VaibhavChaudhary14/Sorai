-- Sorai (DoodleDaily) production schema
-- Strict RLS on all user tables; service_role only writes for news_briefs.

-- 1. User profiles & synced app state
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null default 'Friend',
  morning_time text not null default '08:00',
  timezone text not null default 'UTC',
  pet_species text not null default 'pip',
  pet_name text not null default 'Pip',
  pet_accessory text not null default 'crown',
  pet_personality text not null default 'hype',
  my_fields text[] not null default array['AI & Tech', 'Design', 'Finance', 'Productivity'],
  news_length text not null default '30',
  onboarded boolean not null default false,
  app_state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "Users can view own profile"
  on public.user_profiles for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can insert own profile"
  on public.user_profiles for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Users can update own profile"
  on public.user_profiles for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

-- 2. Daily tracked activity logs (used by the pet LLM to reflect on yesterday)
create table if not exists public.daily_activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  habits_done int not null default 0,
  habits_total int not null default 0,
  habits_completed_names text[] not null default '{}',
  habits_missed_names text[] not null default '{}',
  todos_done int not null default 0,
  todos_total int not null default 0,
  todos_pending_titles text[] not null default '{}',
  briefs_read int not null default 0,
  spent_amount numeric not null default 0,
  mood text not null default 'Fired Up',
  mood_emoji text not null default '🔥',
  energy int not null default 4 check (energy between 1 and 5),
  win text not null default '',
  note text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create index if not exists idx_daily_activity_user_date
  on public.daily_activity_logs (user_id, log_date desc);

alter table public.daily_activity_logs enable row level security;

create policy "Users can view own activity logs"
  on public.daily_activity_logs for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can insert own activity logs"
  on public.daily_activity_logs for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Users can update own activity logs"
  on public.daily_activity_logs for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

-- 3. Morning LLM pet reflections (Keep / Improve / Drop + yesterday recap)
create table if not exists public.morning_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reflection_date date not null,
  pet_species text not null default 'pip',
  pet_name text not null default 'Pip',
  pet_personality text not null default 'hype',
  summary text not null default '',
  keep_items text[] not null default '{}',
  improve_items text[] not null default '{}',
  drop_items text[] not null default '{}',
  full_note text not null default '',
  mood_emoji text not null default '🌼',
  delivered_at timestamptz not null default now(),
  unique (user_id, reflection_date)
);

create index if not exists idx_morning_reflections_user_date
  on public.morning_reflections (user_id, reflection_date desc);

alter table public.morning_reflections enable row level security;

create policy "Users can view own reflections"
  on public.morning_reflections for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can insert own reflections"
  on public.morning_reflections for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Users can update own reflections"
  on public.morning_reflections for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

-- 4. Curated daily news briefs (written only by service_role Edge Function)
create table if not exists public.news_briefs (
  id text primary key,
  published_date date not null default current_date,
  category text not null,
  title text not null,
  source text not null,
  source_url text not null default '',
  short30 text not null,
  short60 text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_news_briefs_date_cat
  on public.news_briefs (published_date desc, category);

alter table public.news_briefs enable row level security;

create policy "Anyone can read daily news briefs"
  on public.news_briefs for select
  to authenticated, anon
  using ( true );

-- Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_daily_activity_updated_at on public.daily_activity_logs;
create trigger trg_daily_activity_updated_at
  before update on public.daily_activity_logs
  for each row execute function public.set_updated_at();
