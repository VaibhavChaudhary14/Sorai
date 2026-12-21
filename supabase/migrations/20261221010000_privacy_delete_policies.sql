-- Add DELETE RLS policies so authenticated users can delete their own records directly.
create policy "Users can delete own profile"
  on public.user_profiles for delete
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can delete own activity logs"
  on public.daily_activity_logs for delete
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can delete own reflections"
  on public.morning_reflections for delete
  to authenticated
  using ( (select auth.uid()) = user_id );
