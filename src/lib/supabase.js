import { accessOf } from '../data.js'
// Supabase accounts for the onboarding flow.
//
// Off unless both public values are set (Vercel → Project → Settings → Environment Variables):
//   VITE_SUPABASE_URL        https://<project-ref>.supabase.co
//   VITE_SUPABASE_ANON_KEY   the project's anon / publishable key
// Both are public by design: what the anon key can reach is decided by the row-level security
// policies in supabase/schema.sql, which let a signed-in user read and write only their own rows.
// The service_role key bypasses those policies. It must never be put in this app or in a VITE_ variable.
//
// The public demo dashboard does not read from here: it keeps its fictional sample data.

import { REGIONS } from '../data.js'

const URL_ = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const KEY_ = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const isSupabaseConfigured = /^https:\/\/\S+$/.test(URL_) && KEY_.length > 20

// A password reset link comes back as #access_token=…&type=recovery, or #error_code=otp_expired when it is too old.
// Read it before the app or the auth client looks at the address, then take the tokens off the address bar.
const RESET_FLAG = 'adsync.resetting' // this tab opened a valid link, so a reload still shows the new-password form
const resetLink = (() => {
  if (!isSupabaseConfigured || typeof window === 'undefined') return {}
  const p = new URLSearchParams(window.location.hash.slice(1))
  const failed = p.get('error_code') === 'otp_expired'
  const tokens = p.get('type') === 'recovery' && p.get('access_token') && p.get('refresh_token')
    ? { access_token: p.get('access_token'), refresh_token: p.get('refresh_token') } : null
  if (tokens || failed) window.history.replaceState(null, '', `${window.location.pathname}#reset-password`)
  return { tokens, failed }
})()

// The client library is only downloaded when Supabase is configured, so the demo build stays light.
let clientPromise
function client() {
  if (!isSupabaseConfigured) return Promise.reject(new Error('Accounts aren’t set up for this site.'))
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(URL_, KEY_, {
    auth: {
      flowType: 'pkce', // the OAuth / email-link result comes back as ?code=, which leaves #routes alone
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }))
  return clientPromise
}

// Current session (after any ?code= on the URL has been exchanged), or null.
export async function getSession() {
  const sb = await client()
  const { data } = await sb.auth.getSession()
  return data.session
}
// Calls cb(event, session) on sign-in / sign-out / refresh; returns an unsubscribe function.
export function onAuthChange(cb) {
  let off = () => {}
  let stopped = false
  client().then((sb) => {
    if (stopped) return
    const { data } = sb.auth.onAuthStateChange(cb)
    off = () => data.subscription.unsubscribe()
  }).catch(() => {})
  return () => { stopped = true; off() }
}

// Where to land after a redirect (OAuth or an email link). localStorage, so a confirmation link
// opened in a new tab still finds it.
const RETURN_KEY = 'adsync.returnTo'
export function rememberReturn(route) { try { localStorage.setItem(RETURN_KEY, route) } catch { /* ignore */ } }
export function takeReturn() {
  try { const r = localStorage.getItem(RETURN_KEY); localStorage.removeItem(RETURN_KEY); return r } catch { return null }
}
export function peekReturn() { try { return localStorage.getItem(RETURN_KEY) } catch { return null } }

// The page itself, without query or hash: this is what goes in Supabase's redirect allowlist.
const siteUrl = () => `${window.location.origin}${window.location.pathname}`

// Plain-language messages for the errors people actually hit.
export function friendly(err) {
  const m = String(err?.message || err || '')
  const code = err?.code || ''
  if (code === 'user_already_exists' || /already registered|already exists/i.test(m)) return { kind: 'exists', text: 'An account with this email already exists. Sign in instead.' }
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(m)) return { kind: 'credentials', text: 'That email and password don’t match. Check them and try again.' }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(m)) return { kind: 'unconfirmed', text: 'Confirm your email first: open the link we sent you, then sign in.' }
  if (code === 'same_password') return { kind: 'weak', text: 'That is your current password. Choose a different one.' }
  if (code === 'email_address_not_authorized') return { kind: 'email', text: 'ADSYNC can’t send email to this address yet. Ask the person who invited you for help.' }
  if (code === 'weak_password' || /password should|weak password/i.test(m)) return { kind: 'weak', text: m || 'Choose a stronger password.' }
  if (code === 'over_email_send_rate_limit' || /rate limit/i.test(m)) return { kind: 'rate', text: 'Too many attempts. Wait a minute and try again.' }
  if (/provider is not enabled|unsupported provider/i.test(m)) return { kind: 'provider', text: 'This sign-in option isn’t switched on for ADSYNC yet. Use your email instead.' }
  if (/could not find the function|schema cache/i.test(m)) return { kind: 'setup', text: 'This needs a database update that hasn’t been run yet. Ask the agency to run supabase/approvals.sql.' }
  if (/mime type|invalid_mime/i.test(m)) return { kind: 'file', text: 'That file type isn’t allowed. Use PNG, JPG, WebP, GIF, PDF, MP4, WebM or MOV.' }
  if (/exceeded the maximum allowed size|payload too large|entity too large/i.test(m)) return { kind: 'file', text: 'That file is too big. The limit is 25 MB.' }
  if (/bucket not found/i.test(m)) return { kind: 'setup', text: 'File storage isn’t set up yet. Run supabase/approval_files.sql.' }
  if (/failed to fetch|network|load failed/i.test(m)) return { kind: 'network', text: 'Couldn’t reach ADSYNC. Check your connection and try again.' }
  return { kind: 'other', text: m || 'Something went wrong. Try again.' }
}

// Sign-up. When the project requires email confirmation Supabase returns no session:
// the caller must say so, not treat the user as signed in.
export async function signUp({ email, password, name, role }) {
  const { data, error } = await (await client()).auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: name.trim(), role }, emailRedirectTo: siteUrl() },
  })
  if (error) throw error
  // With confirmation on, an email that is already registered comes back as a user with no identities.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw Object.assign(new Error('User already registered'), { code: 'user_already_exists' })
  }
  return { session: data.session, needsConfirm: !data.session }
}

export async function signIn({ email, password }) {
  const { data, error } = await (await client()).auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw error
  return data.session
}

// Leaves the page for Google / Apple; Supabase brings the browser back to siteUrl().
export async function signInWithProvider(provider, returnTo) {
  rememberReturn(returnTo)
  const { error } = await (await client()).auth.signInWithOAuth({ provider, options: { redirectTo: siteUrl() } })
  if (error) { takeReturn(); throw error }
}

export async function signOut() {
  if (!isSupabaseConfigured) return true
  try {
    const sb = await client()
    await sb.auth.signOut({ scope: 'local' }).catch(() => {})
    const { data } = await sb.auth.getSession()
    if (data.session) return false
  } catch { return false }
  try { ['adsync.me', 'adsync.side'].forEach((k) => localStorage.removeItem(k)) } catch { /* ignore */ } // Today's "this is me" belongs to the person who left
  return true
}

// Your profile (src/screens/Profile.jsx): your own row, plus every role you hold.
export async function loadProfile() {
  const sb = await client()
  const { data: { session } } = await sb.auth.getSession()
  const uid = session?.user?.id
  if (!uid) throw new Error('Sign in first.')
  const { error } = await sb.rpc('portal_claim') // picks up invites sent to this email
  if (error) throw error
  const [me, ws, teams, mine] = await Promise.all([
    sb.from('profiles').select('full_name, role, photo').eq('id', uid).maybeSingle(),
    sb.from('workspaces').select('name').eq('owner_id', uid).maybeSingle(),
    sb.rpc('portal_my_teams'),
    sb.from('portal_members').select('client_id, portal_clients(name)').eq('user_id', uid),
  ])
  for (const r of [me, ws, teams, mine]) if (r.error) throw r.error
  return {
    name: me.data?.full_name || accountFromUser(session.user).name, title: me.data?.role || '', photo: me.data?.photo || '',
    workspace: ws.data?.name || '', teams: teams.data,
    clients: mine.data.map((m) => ({ id: m.client_id, name: m.portal_clients?.name || 'Client' })),
  }
}
export async function saveProfile({ name, title }) {
  const sb = await client()
  const { data: { session } } = await sb.auth.getSession()
  if (!session) throw new Error('Sign in first.')
  const { data, error } = await sb.from('profiles')
    .upsert({ id: session.user.id, full_name: name.trim().slice(0, 120), role: title.slice(0, 60), updated_at: new Date().toISOString() })
    .select('full_name, role').single()
  if (error) throw error
  return { name: data.full_name, title: data.role }
}
// photo: a small JPEG data URL made by src/lib/photo.js, or '' to remove it (supabase/profile_photo.sql).
export async function savePhoto(photo) {
  const sb = await client()
  const { data: { session } } = await sb.auth.getSession()
  if (!session) throw new Error('Sign in first.')
  const { data, error } = await sb.from('profiles').upsert({ id: session.user.id, photo, updated_at: new Date().toISOString() }).select('photo').single()
  if (error) throw error
  return data.photo
}
// The name and photo to show for the signed-in person. The profile wins: Google puts its own name back at every sign-in.
export async function myCard() {
  const s = await getSession()
  if (!s) return { name: '', photo: '' }
  const { data } = await (await client()).from('profiles').select('full_name, photo').eq('id', s.user.id).maybeSingle()
  return { name: (data?.full_name || accountFromUser(s.user).name).trim(), photo: data?.photo || '' }
}

// Forgot password (src/screens/ResetPassword.jsx).
export const passwordReset = {
  email: '', // what was typed on the sign-in form, and which form it was
  from: 'client-portal',
  open(email, from) { this.email = (email || '').trim(); this.from = from; resetLink.failed = false; window.location.hash = 'reset-password' },
  opened() { try { return Boolean(resetLink.tokens) || sessionStorage.getItem(RESET_FLAG) === '1' } catch { return Boolean(resetLink.tokens) } },
  linkFailed: () => Boolean(resetLink.failed),
  clear() { resetLink.tokens = null; resetLink.failed = false; resetLink.ready = null; try { sessionStorage.removeItem(RESET_FLAG) } catch { /* private mode */ } },
  // Sent from a throwaway client using the implicit flow: a PKCE link only opens in the browser that asked for it,
  // and people often ask on a laptop and open the email on a phone.
  async send(email) {
    const { createClient } = await import('@supabase/supabase-js')
    const sb = createClient(URL_, KEY_, { auth: { flowType: 'implicit', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'adsync-reset' } })
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: siteUrl() })
    if (error) throw error
  },
  // Turns the opened link into a session. The link works once, so the result is kept.
  start() {
    resetLink.ready ??= (async () => {
      const sb = await client()
      const { data, error } = resetLink.tokens ? await sb.auth.setSession(resetLink.tokens) : await sb.auth.getSession()
      if (error) throw error
      if (!data.session) throw new Error('No session')
      resetLink.tokens = null
      try { sessionStorage.setItem(RESET_FLAG, '1') } catch { /* private mode */ }
      return data.session
    })()
    return resetLink.ready
  },
  async save(password) {
    const sb = await client()
    const { error } = await sb.auth.updateUser({ password })
    if (error) throw error
    this.clear()
    const out = await sb.auth.signOut({ scope: 'others' }).catch((error) => ({ error }))
    return { othersOut: !out.error }
  },
}

// The account fields a session can fill. provider is 'email', 'google' or 'apple'.
export function accountFromUser(user) {
  const meta = user?.user_metadata || {}
  return {
    email: user?.email || '',
    name: meta.full_name || meta.name || '',
    role: meta.role || '',
    provider: user?.app_metadata?.provider || 'email',
  }
}

// Saved onboarding for the signed-in user, in the app's own data shape (null if nothing saved).
export async function loadSaved() {
  const sb = await client()
  const [{ data: profile, error: e1 }, { data: ws, error: e2 }] = await Promise.all([
    sb.from('profiles').select('full_name, role').maybeSingle(),
    sb.from('workspaces').select('name, website, size, services, timezone, preferences, launched_at, workspace_invites(email, role, access)').maybeSingle(),
  ])
  if (e1) throw e1
  if (e2) throw e2
  if (!profile && !ws) return null
  const region = ws ? REGIONS.findIndex((r) => r.tz === ws.timezone) : -1
  return {
    launched: Boolean(ws?.launched_at),
    account: profile ? { name: profile.full_name || '', role: profile.role || '' } : {},
    workspace: ws ? {
      name: ws.name || '', website: ws.website || '', size: ws.size || '', services: ws.services || [],
      ...(region >= 0 ? { region, regionDetected: false } : {}),
    } : null,
    prefs: ws?.preferences && typeof ws.preferences === 'object' ? ws.preferences : null,
    invites: ws ? (ws.workspace_invites || []).map((i) => ({ email: i.email, role: i.role, access: i.access || 'Member' })) : null,
  }
}

// Launch: one transaction on the database side (public.save_onboarding), checked by RLS.
export async function saveOnboarding(data) {
  const { account: a, workspace: w, prefs, team } = data
  const r = REGIONS[w.region] || REGIONS[0]
  const { error } = await (await client()).rpc('save_onboarding', {
    profile: { full_name: a.name.trim(), role: a.role || 'Agency Owner' },
    workspace: {
      name: w.name.trim(), website: w.website.trim(), size: w.size, services: w.services,
      country: r.country, timezone: r.tz, currency: r.cur, preferences: prefs,
    },
    invites: team.invites.map((i) => ({ email: i.email.trim().toLowerCase(), role: i.role, access: i.access || accessOf(i.role) })),
  })
  if (error) throw error
}

// ---------- Client portal (see supabase/portal.sql) ----------
// Everything below runs as the signed-in user, so row-level security decides what comes back:
// a client sees only the clients they were invited to; an agency sees the clients it owns.
export const portal = {
  // Links the signed-in user to every client that invited their confirmed email, then reads their rows.
  async load() { await this.claim(); return this.read() },
  // Turns invites sent to my email into membership. Has to finish before anything is read.
  async claim() {
    const { error } = await (await client()).rpc('portal_claim')
    if (error) throw error
  },
  async read() {
    const sb = await client()
    const [clients, campaigns, approvals, invoices, ws, mine, team] = await Promise.all([
      sb.from('portal_clients').select('id, name, industry, brand, brand_a, brand_b, brand_pattern, brand_mark, brand_label, is_sample, owner_id').order('created_at'),
      sb.from('portal_campaigns').select('*').order('created_at'),
      sb.from('portal_approvals').select('*').order('created_at'),
      sb.from('portal_invoices').select('*').order('issued_on', { ascending: false }),
      sb.from('workspaces').select('id, name, services, preferences').maybeSingle(),
      sb.auth.getUser(),
      sb.rpc('portal_agency_client_ids'), // clients I work on for an agency: my own, plus my team's (supabase/team.sql)
    ])
    for (const r of [clients, campaigns, approvals, invoices, ws]) if (r.error) throw r.error
    const uid = mine.data?.user?.id || null
    const agencyIds = !team.error && Array.isArray(team.data) ? team.data.map((x) => (typeof x === 'string' ? x : Object.values(x)[0])) : clients.data.filter((c) => c.owner_id === uid).map((c) => c.id)
    return {
      userId: uid,
      isAgency: Boolean(ws.data),
      workspaceId: ws.data?.id || null,
      workspace: ws.data || null,
      agencyIds,
      clients: clients.data, campaigns: campaigns.data, approvals: approvals.data, invoices: invoices.data,
    }
  },
  // Settings: the owner's agency name and choices. Row-level security lets only the owner change their workspace.
  async saveWorkspace(id, { name, prefs }) {
    const sb = await client()
    const patch = { updated_at: new Date().toISOString() }
    if (name) patch.name = name
    if (prefs) { // read first, so other saved choices stay
      const { data, error } = await sb.from('workspaces').select('preferences').eq('id', id).single()
      if (error) throw error
      patch.preferences = { ...data.preferences, ...prefs }
    }
    const { data, error } = await sb.from('workspaces').update(patch).eq('id', id).select('id, name, services, preferences').single()
    if (error) throw error
    return data
  },
  // The agency's own team (supabase/team.sql). Only the workspace owner can invite people, change roles or remove people.
  async team() {
    const { data, error } = await (await client()).rpc('portal_team_list')
    if (error) throw error
    return data || []
  },
  async inviteTeammate(workspaceId, email, role, access = 'Member') {
    const { error } = await (await client()).from('workspace_invites').insert({ workspace_id: workspaceId, email: email.trim().toLowerCase(), role: role.trim().slice(0, 60) || 'Designer', access })
    if (error) throw error
  },
  // Changes the invite and, if they have joined, their membership. Returns the role as saved.
  async changeRole(email, role) {
    const { data, error } = await (await client()).rpc('portal_team_role', { p_email: email, p_role: role })
    if (error) throw error
    return data
  },
  async removeTeammate(email) {
    const { error } = await (await client()).rpc('portal_team_remove', { p_email: email })
    if (error) throw error
  },
  async invites(clientId) {
    const { data, error } = await (await client()).from('portal_invites').select('id, email, claimed_at').eq('client_id', clientId).order('created_at')
    if (error) throw error
    return data
  },
  async invite(clientId, email) {
    const { error } = await (await client()).from('portal_invites').insert({ client_id: clientId, email: email.trim().toLowerCase() })
    if (error) throw error
  },
  async removeInvite(id) {
    const { error } = await (await client()).from('portal_invites').delete().eq('id', id)
    if (error) throw error
  },
  // ---- Agency writes. Each runs as the signed-in user, so row-level security (supabase/portal.sql) is what
  // decides: you can only add, change or remove rows under clients you own. Nothing here uses a service key.
  // Projects and tasks live in supabase/projects.sql; if that hasn't been run yet this just returns empty lists.
  async loadProjects() {
    const sb = await client()
    const [pr, tk, st] = await Promise.all([
      sb.from('portal_projects').select('*').order('created_at'),
      sb.from('portal_tasks').select('*').order('created_at'),
      sb.from('portal_strategies').select('*').order('created_at'),
    ])
    const rows = (r) => (!r.error && Array.isArray(r.data) ? r.data : [])
    return { projects: rows(pr), tasks: rows(tk), strategies: rows(st) }
  },
  // Meetings live in supabase/meetings.sql; if that hasn't been run yet this just returns an empty list.
  async loadMeetings() {
    const r = await (await client()).from('portal_meetings').select('*').order('meet_on').order('meet_at')
    if (r.error) throw r.error
    return r.data || []
  },
  async requestMeeting(clientId, f) {
    const { error } = await (await client()).from('portal_meetings').insert({ client_id: clientId, title: f.title.trim(), kind: f.kind, meet_on: f.date, meet_at: f.time, note: (f.note || '').trim() })
    if (error) throw error
  },
  // Agency pulse (supabase/agency_pulse.sql). Answers are never readable: only the summary function returns group totals.
  async pulseLink() {
    const sb = await client()
    const got = await sb.from('portal_pulse_links').select('token').maybeSingle()
    if (got.error) throw got.error
    if (got.data?.token) return got.data.token
    const made = await sb.from('portal_pulse_links').insert({}).select('token').single()
    if (made.error) throw made.error
    return made.data.token
  },
  async rotatePulseLink() {
    const t = `${crypto.randomUUID().replace(/-/g, '')}${crypto.randomUUID().replace(/-/g, '')}`
    const sb = await client()
    const uid = (await sb.auth.getUser()).data.user?.id
    const { error } = await sb.from('portal_pulse_links').update({ token: t }).eq('owner_id', uid)
    if (error) throw error
    return t
  },
  async pulseSummary() {
    const { data, error } = await (await client()).rpc('portal_pulse_summary')
    if (error) throw error
    return Array.isArray(data) ? data : []
  },
  // Proof room pins on approvals (supabase/proof_pins.sql). The database sets who wrote a pin and who may close it.
  // Photos of people on my clients, by id (supabase/profile_faces.sql).
  async faces(ids) {
    const { data, error } = await (await client()).rpc('portal_faces', { p_ids: ids })
    if (error) throw error
    return data || []
  },
  async loadPins() {
    const r = await (await client()).from('portal_pins').select('*').order('created_at')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async addPin(approvalId, kind, body, spot) {
    const row = { approval_id: approvalId, kind, body, ...(spot ? { file_id: spot.fileId, x: spot.x, y: spot.y } : {}) }
    const { error } = await (await client()).from('portal_pins').insert(row)
    if (error) throw error
  },
  async setPinStatus(id, status) {
    const { error } = await (await client()).from('portal_pins').update({ status }).eq('id', id)
    if (error) throw error
  },
  // Project costs (supabase/project_costs.sql): owner-only, one row per project.
  async loadCosts() {
    const r = await (await client()).from('portal_project_costs').select('project_id, spent_inr')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async setCost(projectId, spent) {
    const { error } = await (await client()).from('portal_project_costs').upsert({ project_id: projectId, spent_inr: spent, updated_at: new Date().toISOString() })
    if (error) throw error
  },
  // Extra-work quotes (supabase/extras.sql). The client decides through one function; the agency writes with normal rows.
  async loadExtras() {
    const r = await (await client()).from('portal_extras').select('*').order('created_at', { ascending: false })
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async decideExtra(id, decision) {
    const { error } = await (await client()).rpc('portal_client_decide_extra', { p_id: id, p_decision: decision })
    if (error) throw error
  },
  // Real approvals (supabase/approvals.sql). Only a client member can decide; the agency can only reopen for a new round.
  async decideApproval(id, decision, note) {
    const { error } = await (await client()).rpc('portal_client_decide_approval', { p_id: id, p_decision: decision, p_note: note || '' })
    if (error) throw error
  },
  async reopenApproval(id, version) {
    const { error } = await (await client()).rpc('portal_agency_reopen_approval', { p_id: id, p_version: version || null })
    if (error) throw error
  },
  async loadApprovalEvents() {
    const r = await (await client()).from('portal_approval_events').select('*').order('created_at')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  // Files on approvals (supabase/approval_files.sql): a private bucket; links are signed and expire after an hour.
  async loadFiles() {
    const r = await (await client()).from('portal_approval_files').select('*').order('created_at')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async uploadFile(approval, file) {
    const sb = await client()
    const safe = file.name.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-80) || 'file'
    const path = `${approval.client_id}/${approval.id}/${crypto.randomUUID().slice(0, 8)}-${safe}`
    const up = await sb.storage.from('approval-files').upload(path, file, { contentType: file.type, upsert: false })
    if (up.error) throw up.error
    const { error } = await sb.from('portal_approval_files').insert({ approval_id: approval.id, path, name: file.name.slice(0, 200), mime: file.type, size_bytes: file.size })
    if (error) { await sb.storage.from('approval-files').remove([path]); throw error }
  },
  async removeFile(row) {
    const sb = await client()
    const { data, error } = await sb.from('portal_approval_files').delete().eq('id', row.id).select('id')
    if (error) throw error
    if (!data?.length) throw new Error('This file belongs to a decided version, so it stays in the record.')
    await sb.storage.from('approval-files').remove([row.path])
  },
  // Before a client is removed: take its pictures out of storage. Approved ones are kept by the storage rules.
  async clearFiles(paths) { if (paths.length) await (await client()).storage.from('approval-files').remove(paths).catch(() => {}) },
  // Review links (supabase/review_links.sql): approve without an account. The key is shown once; only its hash is kept.
  async createReviewLink(approvalId, days = 7) {
    const { data, error } = await (await client()).rpc('portal_review_link_create', { p_approval: approvalId, p_days: days })
    if (error) throw error
    return data
  },
  async loadReviewLinks(approvalId) {
    const r = await (await client()).from('portal_review_links').select('id, created_at, expires_at, revoked_at, last_opened_at, opens')
      .eq('approval_id', approvalId).is('revoked_at', null).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false })
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async revokeReviewLink(id) {
    const { error } = await (await client()).rpc('portal_review_link_revoke', { p_id: id })
    if (error) throw error
  },
  // Email alerts when a client decides (supabase/decision_emails.sql). The database sends them; the key never reaches the app.
  async emailStatus() {
    const { data, error } = await (await client()).rpc('portal_email_status')
    if (error) throw error
    return data
  },
  async setDecisionEmails(on) {
    const sb = await client()
    const { data: { session } } = await sb.auth.getSession()
    const { error } = await sb.from('notification_prefs').upsert({ user_id: session.user.id, decision_emails: on })
    if (error) throw error
  },
  async sendTestEmail() {
    const { error } = await (await client()).rpc('portal_email_test')
    if (error) throw error
  },
  async fileUrl(path) {
    const { data, error } = await (await client()).storage.from('approval-files').createSignedUrl(path, 3600)
    if (error) throw error
    return data.signedUrl
  },
  // Client steps (supabase/client_step.sql). A client sees only the steps that are their turn, and replies through one function.
  async clientSteps() {
    const r = await (await client()).rpc('portal_client_steps')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async clientReply(taskId, message) {
    const { error } = await (await client()).rpc('portal_client_reply', { p_task: taskId, p_message: message || '' })
    if (error) throw error
  },
  async loadReminders(taskId) {
    const r = await (await client()).from('portal_task_reminders').select('id, created_at').eq('task_id', taskId).order('created_at')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  // The agency's own people for the task picker: the owner plus everyone invited in onboarding, and the size chosen there.
  async roster() {
    const sb = await client()
    const [{ data: ws }, { data: me }] = await Promise.all([
      sb.from('workspaces').select('size, workspace_invites(email, role)').maybeSingle(),
      sb.from('profiles').select('full_name, role').maybeSingle(),
    ])
    const pretty = (email) => email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 80)
    const people = [...(me?.full_name ? [{ name: me.full_name.slice(0, 80), role: me.role || 'Owner' }] : []), ...((ws?.workspace_invites || []).map((i) => ({ name: pretty(i.email), role: i.role || '' })))]
    return { size: ws?.size || '', people: people.filter((p, i) => p.name && people.findIndex((q) => q.name === p.name) === i) }
  },
  async addMany(table, rows) {
    if (!rows.length) return
    const { error } = await (await client()).from(table).insert(rows)
    if (error) throw error
  },
  // Teammates (supabase/team_tasks.sql): the agencies I work for, the names tasks know me by, and moving my own part.
  async myTeams() {
    const { data, error } = await (await client()).rpc('portal_my_teams')
    if (error) throw error
    return data || []
  },
  async myNames() {
    const { data, error } = await (await client()).rpc('portal_my_names')
    if (error) throw error
    return data || []
  },
  async teamTask(id, status) {
    const { error } = await (await client()).rpc('portal_team_task_status', { p_task: id, p_status: status })
    if (error) throw error
  },
  async teamStep(id, done) {
    const { error } = await (await client()).rpc('portal_team_step_done', { p_step: id, p_done: done })
    if (error) throw error
  },
  // Task detail (supabase/task_detail.sql): steps for every task, and the notes of one task. Empty if that script hasn't run.
  async loadSteps() {
    const r = await (await client()).from('portal_task_steps').select('*').order('position')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async loadNotes(taskId) {
    const r = await (await client()).from('portal_task_notes').select('*').eq('task_id', taskId).order('created_at')
    return !r.error && Array.isArray(r.data) ? r.data : []
  },
  async add(table, row) {
    const { data, error } = await (await client()).from(table).insert(row).select().single()
    if (error) throw error
    return data
  },
  async change(table, id, patch) {
    const { data, error } = await (await client()).from(table).update(patch).eq('id', id).select().single()
    if (error) throw error
    return data
  },
  async remove(table, id) {
    const { error } = await (await client()).from(table).delete().eq('id', id)
    if (error) throw error
  },
  async createSample(name, email) {
    const { data, error } = await (await client()).rpc('portal_create_sample', { p_name: name, p_email: email || '' })
    if (error) throw error
    return data
  },
  async signUpClient({ email, password, name = '' }) {
    const { data, error } = await (await client()).auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim().slice(0, 120) }, emailRedirectTo: siteUrl() } })
    if (error) throw error
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw Object.assign(new Error('User already registered'), { code: 'user_already_exists' })
    }
    rememberReturn('client-portal')
    return { session: data.session, needsConfirm: !data.session }
  },
}

// A client reviews one item through the agency's review link (#approve/<key>), without an account.
// Client request form (supabase/requests.sql).
export const requests = {
  url: (token) => `${window.location.origin}${window.location.pathname}#request/${token}`,
  async link() { const { data, error } = await (await client()).rpc('portal_request_link'); if (error) throw error; return data },
  async agency(token) { const { data, error } = await (await client()).rpc('portal_request_agency', { p_token: token }); if (error) throw error; return data },
  async send(token, brief) { const { error } = await (await client()).rpc('portal_request_send', { p_token: token, p: brief }); if (error) throw error },
  async list() { const { data, error } = await (await client()).from('portal_requests').select('*').order('created_at', { ascending: false }); if (error) throw error; return data },
  async attach(id, approval) { const { error } = await (await client()).rpc('portal_request_attach', { p_request: id, p_approval: approval }); if (error) throw error },
  async update(id, patch) { const { error } = await (await client()).from('portal_requests').update(patch).eq('id', id); if (error) throw error },
}

export const reviewLink = {
  // A picture opens only with this link's key (supabase/review_links.sql, portal_link_file_open).
  async fileUrl(token, path) {
    const r = await fetch(`${URL_}/storage/v1/object/sign/approval-files/${path.split('/').map(encodeURIComponent).join('/')}`, {
      method: 'POST', body: JSON.stringify({ expiresIn: 3600 }),
      headers: { apikey: KEY_, Authorization: `Bearer ${KEY_}`, 'Content-Type': 'application/json', 'x-review-token': token },
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok || !d.signedURL) throw new Error('This file can’t be opened. Reload the page, or ask your agency for a new link.')
    return `${URL_}/storage/v1${d.signedURL}`
  },
  url: (token) => `${window.location.origin}${window.location.pathname}#approve/${token}`,
  async view(token) {
    const { data, error } = await (await client()).rpc('portal_link_view', { p_token: token })
    if (error) throw error
    return data
  },
  async pin(token, name, kind, body, spot) {
    const { error } = await (await client()).rpc('portal_link_pin', { p_token: token, p_name: name, p_kind: kind, p_body: body, p_file_id: spot?.fileId || null, p_x: spot?.x ?? null, p_y: spot?.y ?? null })
    if (error) throw error
  },
  async decide(token, name, decision, note) {
    const { error } = await (await client()).rpc('portal_link_decide', { p_token: token, p_name: name, p_decision: decision, p_note: note || '' })
    if (error) throw error
  },
}

// Teammates answer the weekly pulse through the owner's private link, without an account (anon key, one function).
export async function submitPulse(token, { score, blockers, note, name }) {
  const { error } = await (await client()).rpc('portal_pulse_submit', { p_token: token, p_score: score, p_blockers: blockers, p_note: note, p_name: name })
  if (error) throw error
}
