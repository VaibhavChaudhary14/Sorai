-- Global daily rate limit table + atomic fail-closed rate limit RPC
create table if not exists public.global_rate_limits (
  action text not null,
  window_date date not null default current_date,
  call_count int not null default 0,
  primary key (action, window_date)
);

alter table public.global_rate_limits enable row level security;

create or replace function public.consume_rate_limit(
  p_user_id uuid,
  p_action text,
  p_user_limit int,
  p_global_limit int
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_user_count int;
  v_global_count int;
begin
  if p_user_id is null or p_action is null or p_user_limit <= 0 or p_global_limit <= 0 then
    return false;
  end if;

  insert into public.edge_rate_limits (user_id, action, window_date, call_count)
  values (p_user_id, p_action, v_today, 1)
  on conflict (user_id, action, window_date)
  do update set call_count = public.edge_rate_limits.call_count + 1
  returning call_count into v_user_count;

  if v_user_count > p_user_limit then
    return false;
  end if;

  insert into public.global_rate_limits (action, window_date, call_count)
  values (p_action, v_today, 1)
  on conflict (action, window_date)
  do update set call_count = public.global_rate_limits.call_count + 1
  returning call_count into v_global_count;

  if v_global_count > p_global_limit then
    return false;
  end if;

  return true;
end;
$$;

revoke all on function public.consume_rate_limit(uuid, text, int, int) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(uuid, text, int, int) to service_role;
