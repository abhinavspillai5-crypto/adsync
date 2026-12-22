// Sends one ADSYNC decision email through Resend. Only the database can use it: each call carries an email id and a
// one-time token, which are exchanged for the email itself (portal_email_claim). Callers can't choose who or what to send.
// The Resend key is read from Edge Functions Secrets and is never logged or returned. No service key is used.
const reply = (status: number, result: string) =>
  new Response(JSON.stringify({ result }), { status, headers: { 'Content-Type': 'application/json' } })

// The key may be saved under any name, or with stray quotes or spaces: find the secret that holds a Resend key.
const secrets = () => Object.entries(Deno.env.toObject()).filter(([n]) => !/^(SUPABASE_|SB_|DENO_)/.test(n))
const resendKey = () => {
  const all = secrets().sort(([n]) => (n === 'RESEND_API_KEY' ? -1 : 0))
  for (const [, v] of all) { const m = v.match(/(?<![A-Za-z0-9_])re_[A-Za-z0-9_]{16,}/); if (m) return m[0] }
}
// Names only, never values, and only to a caller with a valid one-time token (the database).
const secretNames = () => secrets().map(([n]) => (/re_/.test(n) ? '(a key saved as a name)' : n)).join(', ')

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, 'POST only')
  let id = '', token = ''
  try { ({ id, token } = await req.json()) } catch { return reply(400, 'bad request') }
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^[0-9a-f]{64}$/.test(token)) return reply(400, 'bad request')

  const anon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const claim = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/portal_email_claim`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_id: id, p_token: token }),
  })
  if (!claim.ok) return reply(502, 'could not read the email')
  const mail = await claim.json()
  if (!mail) return reply(409, 'unknown, used or expired')

  const key = resendKey()
  if (!key) return reply(503, `no Resend key; secrets seen: ${secretNames()}`)
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': id },
    body: JSON.stringify({ from: Deno.env.get('ADSYNC_EMAIL_FROM')?.trim() || 'ADSYNC <onboarding@resend.dev>', ...mail }),
  })
  await sent.body?.cancel()
  return reply(sent.status, sent.ok ? 'sent' : 'refused by Resend')
})
