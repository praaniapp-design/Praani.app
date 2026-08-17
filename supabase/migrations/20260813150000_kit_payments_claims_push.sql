-- Employee kit: Razorpay payments + headphone claims + web push subscriptions.

create table if not exists public.kit_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  install_id text,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount_paise integer not null,
  currency text not null default 'INR',
  base_amount_paise integer not null,
  gst_amount_paise integer not null,
  status text not null default 'created'
    check (status in ('created', 'captured', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists kit_payments_user_id_idx on public.kit_payments (user_id);
create index if not exists kit_payments_status_idx on public.kit_payments (status);

create table if not exists public.headphone_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  payment_id uuid not null references public.kit_payments (id) on delete restrict,
  full_name text not null,
  organization_name text not null,
  ec_no text not null,
  branch_address text not null,
  mobile text not null,
  status text not null default 'pending'
    check (status in ('pending', 'packed', 'dispatched')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (payment_id),
  unique (ec_no)
);

create index if not exists headphone_claims_user_id_idx on public.headphone_claims (user_id);
create index if not exists headphone_claims_status_idx on public.headphone_claims (status);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

alter table public.kit_payments enable row level security;
alter table public.headphone_claims enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "kit_payments_select_own"
  on public.kit_payments for select
  using (auth.uid() = user_id);

create policy "headphone_claims_select_own"
  on public.headphone_claims for select
  using (auth.uid() = user_id);

create policy "headphone_claims_insert_own"
  on public.headphone_claims for insert
  with check (auth.uid() = user_id);

create policy "push_subscriptions_select_own"
  on public.push_subscriptions for select
  using (auth.uid() = user_id);

create policy "push_subscriptions_insert_own"
  on public.push_subscriptions for insert
  with check (auth.uid() = user_id);

create policy "push_subscriptions_update_own"
  on public.push_subscriptions for update
  using (auth.uid() = user_id);

create policy "push_subscriptions_delete_own"
  on public.push_subscriptions for delete
  using (auth.uid() = user_id);
