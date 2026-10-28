-- Park the Thought abuse protection: per-key daily counter (key = salted hash of member id or IP; no raw IP, no text).
create table if not exists public.park_thought_usage (
  key text not null,
  day date not null default (now() at time zone 'Asia/Kolkata')::date,
  count int not null default 0,
  primary key (key, day)
);
alter table public.park_thought_usage enable row level security;
-- No policies: only the service role (edge function) can read or write.

create or replace function public.park_thought_hit(p_key text, p_limit int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare c int;
begin
  insert into park_thought_usage(key, day, count)
  values (p_key, (now() at time zone 'Asia/Kolkata')::date, 1)
  on conflict (key, day) do update set count = park_thought_usage.count + 1
  returning count into c;
  delete from park_thought_usage where day < (now() at time zone 'Asia/Kolkata')::date - 2;
  return c <= p_limit;
end $$;
revoke all on function public.park_thought_hit(text, int) from public, anon, authenticated;
