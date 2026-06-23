-- Hey Linda: profile fields + cross-device sync state.
-- Extends the existing billing migration (profiles, stripe_subscriptions).
-- Safe to run on a fresh OR existing project (idempotent guards throughout).

-- 1) Extend profiles with onboarding + app-facing fields -------------------
alter table public.profiles
  add column if not exists email text,
  add column if not exists onboarding_goal text,
  add column if not exists onboarding_experience text,
  add column if not exists avatar_url text,
  add column if not exists timezone text,
  add column if not exists created_at timestamptz not null default now();

comment on column public.profiles.onboarding_goal is
  'stress | focus | sleep | anxiety | general (mirrors redux moodSlice.onboardingGoal)';
comment on column public.profiles.onboarding_experience is
  'beginner | some | regular (mirrors redux moodSlice.onboardingExperience)';

-- 2) Cross-device app state sync -------------------------------------------
-- One JSON blob per user per "slice" so the client can sync redux-persist
-- slices independently (yoga progress, mood/checkins, breathe favorites,
-- listen favorites, daily routine, home prefs) without a rigid relational
-- schema for fast-moving app state. Each row = one slice for one user.
create table if not exists public.user_app_state (
  user_id uuid not null references auth.users (id) on delete cascade,
  slice text not null,
  state jsonb not null default '{}'::jsonb,
  client_updated_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, slice)
);

create index if not exists user_app_state_user_id_idx on public.user_app_state (user_id);

alter table public.user_app_state enable row level security;

drop policy if exists "user_app_state_select_own" on public.user_app_state;
create policy "user_app_state_select_own"
  on public.user_app_state for select
  using (auth.uid() = user_id);

drop policy if exists "user_app_state_upsert_own" on public.user_app_state;
create policy "user_app_state_upsert_own"
  on public.user_app_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "user_app_state_update_own" on public.user_app_state;
create policy "user_app_state_update_own"
  on public.user_app_state for update
  using (auth.uid() = user_id);

drop policy if exists "user_app_state_delete_own" on public.user_app_state;
create policy "user_app_state_delete_own"
  on public.user_app_state for delete
  using (auth.uid() = user_id);

-- keep updated_at fresh on every write
create or replace function public.touch_user_app_state()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_app_state_touch on public.user_app_state;
create trigger user_app_state_touch
  before update on public.user_app_state
  for each row execute procedure public.touch_user_app_state();

-- 3) Keep profiles.email in sync with auth.users.email ----------------------
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email, updated_at = now();
  return new;
end;
$$;

drop trigger if exists heylinda_sync_profile_email on auth.users;
create trigger heylinda_sync_profile_email
  after insert or update of email on auth.users
  for each row execute procedure public.sync_profile_email();
