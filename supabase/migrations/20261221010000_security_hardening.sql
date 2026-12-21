-- Security hardening migration (DPDP Act 2025, rate limits, audit logs, RLS function fix)

-- 1. Revoke public execution of rls_auto_enable() if present
do $$
begin
  if exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

-- 2. Consent & age-gate fields on user_profiles
alter table public.user_profiles
  add column if not exists consent_accepted_at timestamptz,
  add column if not exists age_confirmed boolean not null default false,
  add column if not exists privacy_version text not null default '2026-12-21';

-- 3. Per-user daily rate limit tracking for AI & email endpoints
create table if not exists public.edge_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  window_date date not null default current_date,
  call_count int not null default 0,
  primary key (user_id, action, window_date)
);

alter table public.edge_rate_limits enable row level security;

create policy "Users can view own rate limits"
  on public.edge_rate_limits for select
  to authenticated
  using ( (select auth.uid()) = user_id );

-- 4. Audit log for logins, exports, and account deletions
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_user_created
  on public.audit_logs (user_id, created_at desc);

alter table public.audit_logs enable row level security;

create policy "Users can view own audit logs"
  on public.audit_logs for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can insert own audit logs"
  on public.audit_logs for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );
