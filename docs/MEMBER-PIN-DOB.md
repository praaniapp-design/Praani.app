# Member PIN + DOB (no SMS)

## Login behaviour
- Same browser / installed PWA keeps the Supabase session → **no PIN every open**
- New device / cleared data → mobile + **PIN** to unlock
- Forgot PIN → mobile + **date of birth** → new PIN
- Wrong / forgotten DOB → **Support reset** form → row in `support_pin_resets`

## Fake mobiles blocked
All-same digit, ascending/descending sequences, repeated pairs (e.g. `9999999999`, `9876543210`).

## Deploy
1. Run migration SQL (or `docs/sql/run-payment-migrations.sql` new block):
   - `supabase/migrations/20260902223000_member_pin_dob_support_practice.sql`
2. Redeploy edge function:
   ```powershell
   npx supabase functions deploy member-auth
   ```

## Ops: pending PIN resets
```sql
select * from support_pin_resets where status = 'pending' order by created_at desc;
```
After verifying identity, set a new PIN via Admin API / temporary script, then:
```sql
update support_pin_resets set status = 'resolved', updated_at = now() where id = '...';
```

## Progress weekly / monthly
- App Progress tab: this week + this month tiles (from local sessions, synced via `user_app_state`)
- DB rollup: `member_practice_daily` + views `v_practice_weekly` / `v_practice_monthly` for dashboard SQL
