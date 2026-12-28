import { useEffect, useState } from 'react'
import { teamChanged } from '../components/TeamList.jsx'
import { friendly, getSession, isSupabaseConfigured, portal } from '../lib/supabase.js'

// The dashboard's Invite button, for real: a teammate joins the agency (workspace_invites) or a client's contact joins
// that one client's portal (portal_invites). Row-level security decides who may invite: only the workspace owner.
// ADSYNC doesn't email invitations, so after saving it hands over a message to send.
const portalUrl = () => `${window.location.origin}${window.location.pathname}#client-portal`
const teamUrl = () => `${portalUrl()}/team` // same sign-in, worded for a teammate; it opens their tasks

export default function InviteDialog({ onClose, onSent }) {
  const [st, setSt] = useState(null) // null = checking, then { kind: 'guest' | 'member' | 'owner' | 'error' }
  const [who, setWho] = useState('team')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Designer')
  const [clientId, setClientId] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let on = true
    ;(async () => {
      try {
        const s = isSupabaseConfigured ? await getSession() : null
        if (!s) return on && setSt({ kind: 'guest' })
        const d = await portal.load()
        if (!on) return
        const clients = d.clients.filter((c) => c.owner_id === d.userId)
        setClientId(clients[0]?.id || '')
        setSt({ kind: d.isAgency ? 'owner' : 'member', me: s.user.email.toLowerCase(), ws: d.workspaceId, clients })
      } catch (e) { if (on) setSt({ kind: 'error', text: friendly(e).text }) }
    })()
    return () => { on = false }
  }, [])
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const send = async (e) => {
    e.preventDefault(); setErr('')
    const to = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return setErr('Enter a full email address, like name@agency.com.')
    if (to === st.me) return setErr('That’s your own email. Invite someone else.')
    const c = st.clients.find((x) => x.id === clientId)
    setBusy(true)
    try {
      if (who === 'team') await portal.inviteTeammate(st.ws, to, role)
      else await portal.invite(c.id, to)
      setDone({ to, who, client: c?.name, text: who === 'team'
        ? `I’ve added you to our team on ADSYNC. Open ${teamUrl()} and create your account with this email: ${to}`
        : `Your ${c.name} portal is ready. Open ${portalUrl()} and choose “Create an account”. Use this email: ${to}` })
      setCopied(false); setEmail(''); onSent?.()
      if (who === 'team') teamChanged()
    } catch (x) {
      setErr(x?.code === '23505' ? `${to} is already invited${who === 'team' ? ' to your team' : ` to ${c.name}`}.` : friendly(x).text)
    } finally { setBusy(false) }
  }
  const copy = async () => { try { await navigator.clipboard.writeText(done.text); setCopied(true) } catch { document.getElementById('inv-msg')?.select() } }
  const close = (label = 'Close') => <button type="button" className="btn btn--back btn--small" onClick={onClose}>{label}</button>

  return (
    <div className="scrim" onClick={onClose}>
      <form className="dialog dp-dialog" role="dialog" aria-modal="true" aria-labelledby="inv-title" onClick={(e) => e.stopPropagation()} onSubmit={send} noValidate>
        <h2 id="inv-title">{done ? 'Invite saved' : 'Invite someone'}</h2>
        {!st && <p role="status">Checking your account…</p>}
        {st?.kind === 'error' && <p className="rv-err" role="alert">{st.text}</p>}
        {st?.kind === 'guest' && <p>You’re looking at the public demo. Sign in with your agency account to invite real people.</p>}
        {st?.kind === 'member' && <p>Only the agency owner can invite people. Ask them to add this person.</p>}
        {st?.kind === 'owner' && done && (
          <>
            <p role="status"><b>{done.to}</b> {done.who === 'team' ? 'can now join your team.' : `can now join the ${done.client} portal, and sees only ${done.client}.`} ADSYNC doesn’t email invites, so send them this message:</p>
            <textarea id="inv-msg" className="inv-msg" readOnly rows={5} value={done.text} aria-label="Message to send" onFocus={(e) => e.target.select()} />
            <div className="sl-acts">
              <button type="button" className="dp-pill" onClick={copy}>{copied ? 'Copied' : 'Copy message'}</button>
              <a className="dp-pill dp-pill--light" href={`https://wa.me/?text=${encodeURIComponent(done.text)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            </div>
          </>
        )}
        {st?.kind === 'owner' && !done && (
          <>
            <div className="inv-who" role="group" aria-label="Who are you inviting?">
              {[['team', 'Teammate'], ['client', 'Client']].map(([k, label]) => (
                <button key={k} type="button" className="inv-opt" aria-pressed={who === k} onClick={() => { setWho(k); setErr('') }}>{label}</button>
              ))}
            </div>
            <p>{who === 'team' ? 'Works on designs for all your clients. Can’t approve, see invoices or invite others.' : 'Sees only the client you choose here, never your other clients.'}</p>
            {who === 'client' && !st.clients.length ? <p className="pr-warn" role="note">You have no clients yet. Add one on the Clients page first.</p> : (
              <>
                {who === 'client' && (
                  <label className="dp-field"><span>Client</span>
                    <select value={clientId} onChange={(e) => setClientId(e.target.value)}>{st.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                  </label>
                )}
                <label className="dp-field"><span>Email</span><input autoFocus type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={who === 'team' ? 'designer@youragency.com' : 'client@theirbrand.com'} /></label>
                {who === 'team' && <label className="dp-field"><span>Role</span><input maxLength={60} value={role} onChange={(e) => setRole(e.target.value)} /></label>}
              </>
            )}
            {err && <p className="rv-err" role="alert">{err}</p>}
          </>
        )}
        <div className="dialog__actions">
          {done ? <>{close('Done')}<button type="button" className="btn btn--pill" onClick={() => setDone(null)}>Invite another</button></>
            : st?.kind === 'owner' ? <>{close('Cancel')}<button type="submit" className="btn btn--pill" disabled={busy || (who === 'client' && !clientId)}>{busy ? 'Saving…' : 'Save invite'}</button></>
              : <>{close()}{st?.kind === 'guest' && <a className="btn btn--pill" href="#welcome">Go to sign in</a>}</>}
        </div>
      </form>
    </div>
  )
}
