-- Hey Linda billing: profiles + Stripe subscription mirror (written by Edge Functions with service role).
-- Enable RLS; authenticated users read own rows only.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  updated_at timestamptz not null default now()
);

create table if not exists public.stripe_subscriptions (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  stripe_subscription_id text not null unique,
  stripe_customer_id text,
  status text not null,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists stripe_subscriptions_user_id_idx on public.stripe_subscriptions (user_id);

alter table public.profiles enable row level security;
alter table public.stripe_subscriptions enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "stripe_subscriptions_select_own"
  on public.stripe_subscriptions for select
  using (auth.uid() = user_id);

-- Optional: keep profile row in sync when auth user is created (anonymous or full).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists heylinda_billing_on_auth_user on auth.users;
create trigger heylinda_billing_on_auth_user
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
