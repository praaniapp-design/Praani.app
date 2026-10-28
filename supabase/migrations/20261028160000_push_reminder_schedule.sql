-- Web push reminders that reach a closed app: per-subscription schedule + de-dupe keys.
alter table public.push_subscriptions
  add column if not exists reminders_on boolean not null default false,
  add column if not exists schedule jsonb not null default '{}'::jsonb,
  add column if not exists sent_keys jsonb not null default '[]'::jsonb;
create index if not exists push_subscriptions_reminders_on_idx on public.push_subscriptions (reminders_on) where reminders_on;
-- pg_cron + pg_net job (created separately with the secret, not stored in git):
--   select cron.schedule('praani-due-reminders', '*/5 * * * *', $$ select net.http_post(
--     url := 'https://<project>.supabase.co/functions/v1/send-due-reminders',
--     headers := jsonb_build_object('Authorization', 'Bearer <REMINDER_CRON_SECRET>', 'Content-Type', 'application/json'),
--     body := '{}'::jsonb) $$);
