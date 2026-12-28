import { useCallback, useEffect, useRef, useState } from 'react'
import BrandArt, { lookOf } from '../components/BrandArt.jsx'
import { Badge } from '../demo/Pages.jsx'
import RealProof from '../demo/RealProof.jsx'
import { DecideBox, DecisionLine, DecisionTrail, ReopenBox, ShareLinkBox } from '../demo/ApprovalDecision.jsx'
import { autoLook } from '../components/BrandArt.jsx'
import { MeetingForm, MeetingList } from '../demo/MeetingParts.jsx'
import SocialSignIn from '../components/SocialSignIn.jsx'
import { inr, num } from '../demo/data.js'
import { friendly, getSession, isSupabaseConfigured, onAuthChange, passwordReset, portal, signIn, signOut } from '../lib/supabase.js'

// The real client portal: #client-portal. Sign in with Supabase; each client sees only the rows that
// row-level security allows (supabase/portal.sql). Clients can approve or request changes (supabase/approvals.sql),
// reply to steps and decide on extra-work quotes, each through one checked database function. An agency (a user who has
// finished onboarding) also gets a small tool to add a sample client and invite an email.
const dm = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—')
const dmy = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')

function SignIn({ onDone, team }) {
  const [mode, setMode] = useState(team ? 'signup' : 'signin')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg(null)
    try {
      if (mode === 'signin') onDone(await signIn({ email, password: pw }))
      else {
        const r = await portal.signUpClient({ email, password: pw, name })
        if (r.needsConfirm) setMsg({ ok: true, text: 'Almost there: open the confirmation link we emailed you, then sign in here.' })
        else onDone(r.session)
      }
    } catch (err) { setMsg({ text: friendly(err).text }) } finally { setBusy(false) }
  }
  return (
    <section className="rv-card cp-signin" aria-labelledby="cp-t">
      <h1 id="cp-t">{team ? (mode === 'signin' ? 'Sign in to your team' : 'Join your team') : mode === 'signin' ? 'Sign in to your portal' : 'Create your portal account'}</h1>
      <p>{team ? 'Use the email your agency invited. Your tasks open right after.' : 'Use the email you were invited with. Clients see only their own work; agency teammates see the clients they work on.'}</p>
      <SocialSignIn cloud signin={mode === 'signin'} providers={['google']} returnTo="client-portal" />
      <form onSubmit={submit} className="cp-form">
        {mode === 'signup' && <label className="rv-field">Your name<input required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Shown on your approvals and comments" /></label>}
        <label className="rv-field">Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="rv-field">Password<input type="password" required minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        {msg && <p className={msg.ok ? 'cp-ok' : 'rv-err'} role="alert">{msg.text}</p>}
        <button type="submit" className="dp-pill" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
      </form>
      {mode === 'signin' && <button type="button" className="dp-inline" onClick={() => passwordReset.open(email, 'client-portal')}>Forgot password?</button>}
      <button type="button" className="dp-inline" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMsg(null) }}>
        {mode === 'signin' ? 'First time? Create an account' : 'Already have an account? Sign in'}
      </button>
    </section>
  )
}

// Agency side (owner or teammate): put a new piece of work up for the client's review. Upload its file right after.
function NewReview({ clientId, onDone }) {
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ title: '', kind: '', version: 'v1', note: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }))
  if (!open) return <button type="button" className="dp-pill cp-new" onClick={() => setOpen(true)}>New item for review +</button>
  const save = async (e) => {
    e.preventDefault()
    if (f.title.trim().length < 2) return setErr('Name the piece of work, e.g. Diwali banner.')
    setBusy(true); setErr('')
    try {
      await portal.add('portal_approvals', { client_id: clientId, title: f.title.trim().slice(0, 160), kind: f.kind.trim().slice(0, 60), version: f.version.trim().slice(0, 12) || 'v1', stage: 'Client review', requested_on: new Date().toISOString().slice(0, 10), note: f.note.trim().slice(0, 500) })
      setF({ title: '', kind: '', version: 'v1', note: '' }); setOpen(false); await onDone()
    } catch (x) { setErr(friendly(x).text) } finally { setBusy(false) }
  }
  return (
    <form className="cp-row cp-newform" onSubmit={save} noValidate>
      <label className="rv-field">What is it<input value={f.title} maxLength={160} onChange={set('title')} placeholder="e.g. Diwali banner" /></label>
      <label className="rv-field">Type <small>(optional)</small><input value={f.kind} maxLength={60} onChange={set('kind')} placeholder="e.g. Instagram post" /></label>
      <label className="rv-field cp-short">Version<input value={f.version} maxLength={12} onChange={set('version')} /></label>
      <label className="rv-field">Note for the client <small>(optional)</small><input value={f.note} maxLength={500} onChange={set('note')} placeholder="What should they look at?" /></label>
      <button className="dp-pill" type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add'}</button>
      <button className="dp-inline" type="button" onClick={() => setOpen(false)}>Cancel</button>
      {err && <p className="rv-err" role="alert">{err}</p>}
      <small className="rv-sub">After adding, press “Upload v1 file” on it. The client sees it straight away.</small>
    </form>
  )
}

// Owner only: invite designers and managers. They sign in on this page with that email and can work on every client.
function TeamTools({ workspaceId }) {
  const [list, setList] = useState([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Designer')
  const [msg, setMsg] = useState('')
  const refresh = useCallback(() => portal.team().then(setList).catch((e) => setMsg(friendly(e).text)), [])
  useEffect(() => { refresh() }, [refresh])
  const add = async (e) => {
    e.preventDefault(); setMsg('')
    try { await portal.inviteTeammate(workspaceId, email, role); setEmail(''); setMsg('Teammate invited.'); refresh() } catch (x) { setMsg(friendly(x).text) }
  }
  const remove = async (m) => {
    if (!window.confirm(`Remove ${m.email}? They lose access to all your clients.`)) return
    try { await portal.removeTeammate(m.email); setMsg('Removed.'); refresh() } catch (x) { setMsg(friendly(x).text) }
  }
  return (
    <>
      <h3 className="cp-h3">Your team</h3>
      {list.map((m) => (
        <div key={m.email} className="po-row">
          <span className="po-main"><b>{m.email}</b><small>{m.role || 'Teammate'} · {m.joined ? 'Signed in' : 'Waiting for them to sign in'}</small></span>
          <button type="button" className="dp-inline" onClick={() => remove(m)}>Remove</button>
        </div>
      ))}
      {!list.length && <p className="rv-sub">No teammates yet.</p>}
      <form className="cp-row" onSubmit={add}>
        <label className="rv-field">Teammate’s email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="designer@youragency.com" /></label>
        <label className="rv-field cp-short">Role<input value={role} maxLength={60} onChange={(e) => setRole(e.target.value)} /></label>
        <button className="dp-pill dp-pill--light" type="submit">Invite teammate</button>
      </form>
      {msg && <p className="rv-sub" role="status">{msg}</p>}
      <p className="rv-foot">Teammates can add items for review, upload files, answer pins and send new versions for all your clients. They can’t approve for a client, see invoices, or invite anyone.</p>
    </>
  )
}

// Agency side (owner or teammate): my own email alerts when a client approves or requests changes.
const LAST = { sending: 'is on its way', sent: 'was accepted for delivery', failed: 'failed', 'not set up': 'wasn’t sent, because email sending wasn’t switched on', 'daily limit': 'wasn’t sent: you reached 20 emails in a day' }
function EmailAlerts() {
  const [st, setSt] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const refresh = useCallback(() => portal.emailStatus().then(setSt).catch((e) => setMsg(friendly(e).text)), [])
  useEffect(() => { refresh() }, [refresh])
  // The mail service answers a few seconds after sending, so look again until it has (up to about 20 seconds).
  const [tries, setTries] = useState(0)
  const pending = st?.last?.status === 'sending'
  useEffect(() => {
    if (!pending || tries >= 7) return undefined
    const t = setTimeout(() => { setTries((n) => n + 1); refresh() }, 3000)
    return () => clearTimeout(t)
  }, [pending, tries, refresh])
  const run = async (fn) => { setBusy(true); setMsg(''); try { await fn(); setTries(0); await refresh() } catch (e) { setMsg(friendly(e).text) } finally { setBusy(false) } }
  return (
    <section className="rv-card" aria-labelledby="cp-em">
      <h2 id="cp-em">Email alerts</h2>
      {st && (
        <>
          <label className="pu-share"><input type="checkbox" checked={st.on} disabled={busy} onChange={(e) => { const on = e.target.checked; run(() => portal.setDecisionEmails(on)) }} /> Email me when a client approves or requests changes</label>
          {st.ready ? <p className="rv-sub">Alerts go to <b>{st.email}</b>. Your teammates choose for themselves.</p>
            : <p className="pr-warn" role="note">Email sending isn’t switched on for ADSYNC yet, so no alerts go out. Decisions still show up here.</p>}
          {st.last && <p className="rv-sub" role="status">Your last {st.last.test ? 'test email' : 'alert'} ({new Date(st.last.at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' })}) {LAST[st.last.status]}.{st.last.detail ? ` ${st.last.detail}` : ''}</p>}
          {st.ready && <div className="dp-actions"><button type="button" className="dp-pill dp-pill--light" disabled={busy || (pending && tries < 7)} onClick={() => run(portal.sendTestEmail)}>Send me a test email</button></div>}
        </>
      )}
      {msg && <p className="rv-err" role="alert">{msg}</p>}
    </section>
  )
}

function AgencyTools({ clientId, clients, reload, onPick, workspaceId }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [inv, setInv] = useState([])
  const [more, setMore] = useState('')
  const [msg, setMsg] = useState('')
  const [cname, setCname] = useState('')
  const [cind, setCind] = useState('')
  const [cmail, setCmail] = useState('')
  const own = clients.find((c) => c.id === clientId)
  const refresh = useCallback(() => (clientId ? portal.invites(clientId).then(setInv).catch(() => setInv([])) : setInv([])), [clientId])
  useEffect(() => { refresh() }, [refresh])
  const run = async (fn, done) => { setMsg(''); try { await fn(); setMsg(done); refresh(); reload() } catch (e) { setMsg(friendly(e).text) } }
  return (
    <section className="rv-card" aria-labelledby="cp-ag">
      <h2 id="cp-ag">Agency tools</h2>
      <p className="rv-sub">Only agencies that finished setup see this. Clients never do.</p>
      <h3 className="cp-h3">Add a client</h3>
      <form className="cp-row" onSubmit={(e) => {
        e.preventDefault()
        const n = cname.trim()
        if (n.length < 1) return setMsg('Enter the client’s name.')
        const l = autoLook(n)
        run(async () => {
          const row = await portal.add('portal_clients', { name: n.slice(0, 120), industry: cind.trim().slice(0, 80), brand_a: l.a, brand_b: l.b, brand_pattern: l.pattern, brand_mark: l.mark, brand_label: l.name })
          if (cmail.trim()) await portal.invite(row.id, cmail)
          onPick(row.id)
        }, cmail.trim() ? 'Client added and invited.' : 'Client added.').then(() => { setCname(''); setCind(''); setCmail('') })
      }}>
        <label className="rv-field">Client name<input value={cname} maxLength={120} onChange={(e) => setCname(e.target.value)} placeholder="e.g. Kerala Coffee Co." /></label>
        <label className="rv-field">Industry <small>(optional)</small><input value={cind} maxLength={80} onChange={(e) => setCind(e.target.value)} /></label>
        <label className="rv-field">Client’s email to invite <small>(optional)</small><input type="email" value={cmail} onChange={(e) => setCmail(e.target.value)} placeholder="client@theirbrand.com" /></label>
        <button className="dp-pill" type="submit">Add client</button>
      </form>
      <p className="rv-sub">The client gets its own colours from its name. Change them on the dashboard’s Clients page (Brand look).</p>
      <TeamTools workspaceId={workspaceId} />
      <h3 className="cp-h3">Try it with sample data</h3>
      <form className="cp-row" onSubmit={(e) => { e.preventDefault(); run(() => portal.createSample(name, email), 'Sample client added.').then(() => { setName(''); setEmail('') }) }}>
        <label className="rv-field">Sample client name<input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="e.g. Acme Retail" /></label>
        <label className="rv-field">Invite this email <small>(optional)</small><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@example.com" /></label>
        <button className="dp-pill dp-pill--light" type="submit">Add sample client</button>
      </form>
      {own && (
        <>
          <h3 className="cp-h3">People invited to {own.name}</h3>
          {inv.map((i) => (
            <div key={i.id} className="po-row">
              <span className="po-main"><b>{i.email}</b><small>{i.claimed_at ? 'Signed in' : 'Waiting for them to sign in'}</small></span>
              <button type="button" className="dp-inline" onClick={() => run(() => portal.removeInvite(i.id), 'Invite removed.')}>Remove</button>
            </div>
          ))}
          {!inv.length && <p className="rv-sub">No one invited yet.</p>}
          <form className="cp-row" onSubmit={(e) => { e.preventDefault(); run(() => portal.invite(own.id, more), 'Invite saved.').then(() => setMore('')) }}>
            <label className="rv-field">Invite another email<input type="email" required value={more} onChange={(e) => setMore(e.target.value)} /></label>
            <button className="dp-pill dp-pill--light" type="submit">Invite</button>
          </form>
        </>
      )}
      {msg && <p className="rv-sub" role="status">{msg}</p>}
      <p className="rv-foot">Invites don’t send an email. Tell your client to sign in here with that address. They only get access once they have confirmed it.</p>
    </section>
  )
}

export default function ClientPortal({ returned }) {
  const forTeam = window.location.hash.startsWith('#client-portal/team')
  const [session, setSession] = useState(undefined) // undefined = checking
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [pick, setPick] = useState('')
  const [mts, setMts] = useState([])
  const [steps, setSteps] = useState([])
  const [xs, setXs] = useState([])
  const [pinRows, setPinRows] = useState([])
  const [evs, setEvs] = useState([])
  const [files, setFiles] = useState([])
  const [pnames, setPnames] = useState({})
  const fresh = useRef(false) // just signed in, so a teammate goes on to the dashboard, where their tasks are
  const [deciding, setDeciding] = useState('')
  const [reply, setReply] = useState({})
  const [sending, setSending] = useState('')
  useEffect(() => {
    if (!window.location.hash.startsWith('#client-portal')) window.location.hash = 'client-portal'
    document.title = 'Client portal · Adsync'
    if (!isSupabaseConfigured) { setSession(null); return undefined }
    if (returned) fresh.current = true // back from Google
    getSession().then(setSession).catch(() => setSession(null))
    return onAuthChange((ev, s) => { setSession(s || null); if (ev === 'SIGNED_OUT') setData(null) })
  }, [])
  const load = useCallback(() => portal.load().then(async (d) => {
    // On a team, with no agency or client portal of their own.
    const mate = fresh.current && !d.isAgency && d.clients.every((x) => d.agencyIds.includes(x.id)) && (await portal.myTeams().catch(() => [])).length > 0
    if (mate && window.location.hash.startsWith('#client-portal')) { window.location.hash = 'dashboard/today'; return }
    fresh.current = false
    setData(d); setPick((p) => (d.clients.some((c) => c.id === p) ? p : d.clients[0]?.id || '')); setErr('') }).catch((e) => setErr(friendly(e).text)), [])
  const loadMts = useCallback(() => portal.loadMeetings().then(setMts).catch(() => setMts([])), [])
  const loadSteps = useCallback(() => portal.clientSteps().then(setSteps).catch(() => setSteps([])), [])
  const loadPins = useCallback(() => portal.loadPins().then(setPinRows).catch(() => setPinRows([])), [])
  const loadFiles = useCallback(() => portal.loadFiles().then(setFiles).catch(() => setFiles([])), [])
  const loadEvs = useCallback(() => portal.loadApprovalEvents().then(setEvs).catch(() => setEvs([])), [])
  const loadXs = useCallback(() => portal.loadExtras().then(setXs).catch(() => setXs([])), [])
  useEffect(() => { if (session) { load(); loadMts(); loadSteps(); loadXs(); loadPins(); loadEvs(); loadFiles() } }, [session, load, loadMts, loadSteps, loadXs, loadPins, loadEvs, loadFiles])
  const decide = async (id, d) => { setDeciding(id); try { await portal.decideExtra(id, d); await loadXs() } catch (e) { setErr(friendly(e).text) } finally { setDeciding('') } }
  useEffect(() => { if (session) portal.loadProjects().then((r) => setPnames(Object.fromEntries(r.projects.map((p) => [p.id, p.name])))).catch(() => {}) }, [session])
  const send = async (id) => { setSending(id); try { await portal.clientReply(id, reply[id] || ''); setReply((r) => ({ ...r, [id]: '' })); await loadSteps() } catch (e) { setErr(friendly(e).text) } finally { setSending('') } }

  const out = async () => { if (await signOut()) { setSession(null); setData(null) } else setErr('You’re still signed in. Check your internet connection and try again.') }
  const c = data?.clients.find((x) => x.id === pick)
  const campaigns = data?.campaigns.filter((x) => x.client_id === pick) || []
  // Undecided items first, so the ones that need the client are at the top.
  const approvals = (data?.approvals.filter((x) => x.client_id === pick) || []).sort((a, b) => Number(Boolean(a.decision)) - Number(Boolean(b.decision)))
  const isTeam = Boolean(c && (c.owner_id === data?.userId || data?.agencyIds?.includes(c.id)))
  // A teammate (designer) of the owning agency: works on approvals only; no money, campaigns or client-only tools.
  const mate = isTeam && c?.owner_id !== data?.userId
  const invoices = data?.invoices.filter((x) => x.client_id === pick) || []
  const spend = campaigns.reduce((s, x) => s + Number(x.spend), 0)
  const owed = invoices.filter((x) => x.status !== 'Paid').reduce((s, x) => s + Number(x.amount_inr), 0)

  return (
    <main className="rv">
      <header className="rv-top">
        <span className="rv-brand">ADSYNC</span>
        <span className="po-who">{data?.agencyIds?.length && !data.clients.some((x) => !data.agencyIds.includes(x.id)) ? 'Agency view' : 'Client portal'}</span>
        {session ? <span className="pf-top"><a className="dp-pill dp-pill--light" href="#profile">My profile</a><button type="button" className="dp-pill dp-pill--light" onClick={out}>Log out</button></span> : <span />}
      </header>

      {!isSupabaseConfigured && <section className="rv-card"><h1>Sign-in isn’t set up</h1><p>This site isn’t connected to its accounts service yet.</p></section>}
      {isSupabaseConfigured && session === undefined && <p className="rv-sub" role="status">Checking your sign-in…</p>}
      {isSupabaseConfigured && session === null && <SignIn team={forTeam} onDone={(s) => { fresh.current = true; setSession(s) }} />}

      {session && (
        <>
          <p className="rv-sub">Signed in as <b>{session.user.email}</b>{(data?.isAgency || data?.agencyIds?.length > 0) && <> · <a className="dp-inline" href="#dashboard">Back to dashboard</a></>}</p>
          {err && <p className="rv-err" role="alert">{err}</p>}
          {!data && !err && <p className="rv-sub" role="status">Loading your portal…</p>}
          {data && !data.clients.length && !data.isAgency && (
            <section className="rv-card"><h1>No portal access yet</h1>
              <p>This account hasn’t been invited to a client portal. Ask your agency to invite <b>{session.user.email}</b>, and make sure you’ve confirmed that email.</p></section>
          )}
          {data && data.clients.length > 0 && (
            <>
              <label className="po-pick cp-pick">Client
                <select value={pick} onChange={(e) => setPick(e.target.value)}>{data.clients.map((x) => <option key={x.id} value={x.id}>{x.name}{x.is_sample ? ' (sample)' : ''}</option>)}</select>
              </label>
              {c?.is_sample && <p className="po-banner" role="note">This is sample data with fictional numbers.</p>}
              <section className="po-stats" aria-label="Summary">
                {!mate && <div><small>Campaigns</small><b>{campaigns.length}</b></div>}
                {!mate && <div><small>Spend to date</small><b>{inr(spend)}</b></div>}
                <div><small>{isTeam ? 'Waiting on client' : 'Waiting on you'}</small><b>{approvals.filter((a) => !a.decision && a.stage === 'Client review').length}</b></div>
                {!mate ? <div><small>Outstanding</small><b>{inr(owed)}</b></div> : <div><small>Decided</small><b>{approvals.filter((a) => a.decision).length}</b></div>}
              </section>
              <section className="rv-card" aria-labelledby="cp-a"><h2 id="cp-a">Approvals</h2>
                {isTeam && <NewReview clientId={pick} onDone={load} />}
                {approvals.map((x) => {
                  const openMust = pinRows.filter((p) => p.approval_id === x.id && p.kind === 'must' && p.status === 'Open').length
                  const mine = !isTeam && !x.decision && x.stage === 'Client review'
                  return (
                    <div key={x.id} className="po-row ad-row">
                      <span className="po-main"><b>{x.title}</b><small>{[x.kind, x.version, `requested ${dm(x.requested_on)}`].filter(Boolean).join(' · ')}</small>{x.note && <span className="ad-note">{x.note}</span>}</span>
                      <Badge>{x.decision || (mine ? 'Waiting for you' : isTeam && x.stage === 'Client review' ? 'Waiting on client' : x.stage)}</Badge>
                      <RealProof approval={x} pins={pinRows} role={isTeam ? 'Team' : 'Client'} onChanged={loadPins} files={files} onFiles={isTeam ? loadFiles : undefined} />
                      {mine && <DecideBox approval={x} openMust={openMust} onDone={async () => { await Promise.all([load(), loadEvs()]) }} />}
                      <DecisionLine approval={x} events={evs} />
                      {!isTeam && x.decision === 'Changes requested' && <p className="ad-next">Your agency is making the changes. The new version will appear here for you to review.</p>}
                      {isTeam && !x.decision && x.stage === 'Client review' && <ShareLinkBox approval={x} />}
                      {isTeam && x.decision && <div className="dp-actions"><ReopenBox approval={x} onDone={async () => { await Promise.all([load(), loadEvs(), loadFiles()]) }} /></div>}
                      <DecisionTrail events={evs.filter((e) => e.approval_id === x.id)} />
                    </div>
                  )
                })}
                {!approvals.length && <p>{isTeam ? 'No items yet. Press “New item for review +” to send this client your first design.' : 'Nothing is waiting for you.'}</p>}
              </section>
              {!mate && steps.filter((x) => x.client_id === pick).length > 0 && (
                <section className="rv-card cp-wait" aria-labelledby="cp-w"><h2 id="cp-w">Waiting on you</h2>
                  <p>Your agency can’t move on until you reply to these.</p>
                  {steps.filter((x) => x.client_id === pick).map((x) => (
                    <div key={x.id} className="cp-step">
                      <b>{x.title}</b>
                      <small>{x.project_name}{x.due_on ? ` · please reply by ${dmy(x.due_on)}` : ''}{Number(x.reminders) ? ` · ${x.reminders} ${Number(x.reminders) === 1 ? 'reminder' : 'reminders'} sent` : ''}</small>
                      {x.description && <p>{x.description}</p>}
                      <textarea rows={2} maxLength={300} value={reply[x.id] || ''} onChange={(e) => setReply((r) => ({ ...r, [x.id]: e.target.value }))} placeholder="Your feedback or go-ahead (optional)" aria-label={`Reply to ${x.title}`} />
                      <button type="button" className="dp-pill" disabled={sending === x.id} onClick={() => send(x.id)}>{sending === x.id ? 'Sending…' : 'Send my reply'}</button>
                    </div>
                  ))}
                </section>
              )}
              {!mate && xs.filter((x) => x.client_id === pick).length > 0 && (
                <section className="rv-card" aria-labelledby="cp-x"><h2 id="cp-x">Extra work</h2>
                  <p>Anything outside the agreed scope is quoted here first. Work only starts after you approve.</p>
                  {xs.filter((x) => x.client_id === pick).map((x) => (
                    <div key={x.id} className="mt-item ex-item">
                      <span className="mt-when"><b>₹{Number(x.amount).toLocaleString('en-IN')}</b><small>{x.hours} h × ₹{Number(x.rate).toLocaleString('en-IN')}</small></span>
                      <span className="mt-main"><b>{x.title}</b><small>{pnames[x.project_id] || 'Project'}{x.detail ? ` · ${x.detail}` : ''}</small></span>
                      <Badge>{x.status === 'Quoted' ? 'Waiting for approval' : x.status}</Badge>
                      {x.status === 'Quoted' && (
                        <span className="mt-acts">
                          <button type="button" className="dp-pill" disabled={deciding === x.id} onClick={() => decide(x.id, 'Approved')}>Approve ₹{Number(x.amount).toLocaleString('en-IN')}</button>
                          <button type="button" className="dp-pill dp-pill--light" disabled={deciding === x.id} onClick={() => decide(x.id, 'Declined')}>Decline</button>
                        </span>
                      )}
                    </div>
                  ))}
                </section>
              )}
              {!mate && <>
              <section className="rv-card" aria-labelledby="cp-c"><h2 id="cp-c">Campaigns</h2>
                {campaigns.map((x) => (
                  <div key={x.id} className="po-row">
                    <span className="po-thumb"><BrandArt brand={c?.brand || 'monsoon'} look={lookOf(c)} /></span>
                    <span className="po-main"><b>{x.name}</b><small>{x.channel} · {dm(x.starts_on)} – {dm(x.ends_on)}</small></span>
                    <span className="po-num"><small>Reach</small><b>{x.reach ? num(Number(x.reach)) : '—'}</b></span>
                    <span className="po-num"><small>Conversions</small><b>{x.conversions ? num(Number(x.conversions)) : '—'}</b></span>
                    <Badge>{x.status}</Badge>
                  </div>
                ))}
                {!campaigns.length && <p>No campaigns yet.</p>}
              </section>
              <section className="rv-card" aria-labelledby="cp-i"><h2 id="cp-i">Invoices</h2>
                {invoices.map((x) => (
                  <div key={x.id} className="po-row">
                    <span className="po-main"><b>{x.number}</b><small>Issued {dmy(x.issued_on)} · due {dmy(x.due_on)}</small></span>
                    <b>{inr(Number(x.amount_inr))}</b><Badge>{x.status}</Badge>
                  </div>
                ))}
                {!invoices.length && <p>No invoices yet.</p>}
              </section>
              <section className="rv-card" aria-labelledby="cp-m"><h2 id="cp-m">Meet with us</h2>
                <p>Ask for a time to talk. Your agency will confirm or suggest another.</p>
                <MeetingForm clientId={pick} mode="request" onSubmit={async (f) => { try { await portal.requestMeeting(pick, f); await loadMts(); return '' } catch (e) { return friendly(e).text } }} notify={() => {}} />
                <h3 className="cp-h3">Your meetings</h3>
                <MeetingList items={mts.filter((m) => m.client_id === pick).map((m) => ({ id: m.id, client: m.client_id, title: m.title, kind: m.kind, date: m.meet_on, time: m.meet_at, note: m.note, status: m.status, by: m.requested_by }))} empty="No meetings yet." names={{ [pick]: c?.name }}
                  onDecide={c?.owner_id === data.userId ? async (m, status) => { try { await portal.change('portal_meetings', m.id, { status }); await loadMts() } catch (e) { setErr(friendly(e).text) } } : undefined} />
              </section>
              </>}
            </>
          )}
          {data?.agencyIds?.length > 0 && <EmailAlerts />}
          {data?.isAgency && <AgencyTools clientId={pick} clients={data.clients.filter((x) => x.owner_id === data.userId)} reload={load} onPick={setPick} workspaceId={data.workspaceId} />}
        </>
      )}
      <p className="rv-foot">Everyone sees only what they were invited to. Decisions and uploads are saved with the person’s name and the time.</p>
    </main>
  )
}
