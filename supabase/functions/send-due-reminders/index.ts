/**
 * Cron-driven (pg_cron every 5 minutes): sends due reminders and desk breaks by web push so they
 * reach a closed app. Free and self-hosted: VAPID keys, no paid push service.
 * Auth: Bearer REMINDER_CRON_SECRET. Fails closed when the secret is unset.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'
import { duePushes, sanitizeSchedule } from '../_shared/reminderSchedule.ts'

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  const secret = Deno.env.get('REMINDER_CRON_SECRET') ?? ''
  if (!secret) return json({ error: 'not configured' }, 503)
  if (req.headers.get('Authorization') !== `Bearer ${secret}`)
    return json({ error: 'Unauthorized' }, 401)
  const pub = Deno.env.get('VAPID_PUBLIC_KEY') ?? ''
  const priv = Deno.env.get('VAPID_PRIVATE_KEY') ?? ''
  if (!pub || !priv) return json({ error: 'push not configured' }, 503)
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') ?? 'mailto:support@praani.app', pub, priv)

  const admin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
  const { data: rows, error } = await admin
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth, schedule, sent_keys')
    .eq('reminders_on', true)
    .limit(5000)
  if (error) return json({ error: error.message }, 500)

  const now = Date.now()
  let sent = 0
  let dropped = 0
  for (const row of rows ?? []) {
    const keys: string[] = Array.isArray(row.sent_keys) ? row.sent_keys : []
    const due = duePushes(sanitizeSchedule(row.schedule), now, keys)
    if (!due.length) continue
    const ok: string[] = []
    for (const d of due) {
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          JSON.stringify({ title: d.title, body: d.body, url: d.url, tag: d.key })
        )
        ok.push(d.key)
        sent++
      } catch (e) {
        const code = (e as { statusCode?: number })?.statusCode
        if (code === 404 || code === 410) {
          await admin.from('push_subscriptions').delete().eq('id', row.id)
          dropped++
          break
        }
      }
    }
    if (ok.length) {
      await admin
        .from('push_subscriptions')
        .update({ sent_keys: [...keys, ...ok].slice(-60) })
        .eq('id', row.id)
    }
  }
  return json({ ok: true, checked: rows?.length ?? 0, sent, dropped })
})
