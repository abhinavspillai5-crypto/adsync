import { useState } from 'react'
import { friendly, portal } from '../lib/supabase.js'

// Real approvals (supabase/approvals.sql). The database decides who may decide: only a client member, only while
// the item is in Client review and undecided, and never with must-change pins open. These parts only show it.
const when = (t) => (t ? new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '')

// "Approved by Priya on 12 Mar 2026, 4:10 pm · v2" plus the client's note.
export function DecisionLine({ approval: a }) {
  if (!a.decision) return null
  const ok = a.decision === 'Approved'
  return (
    <div className={`ad-done ${ok ? 'ad-done--ok' : 'ad-done--warn'}`} role="note">
      <b>{ok ? 'Approved' : 'Changes requested'}{a.decided_by_name ? ` by ${a.decided_by_name}` : ''}</b>
      <small>{[a.decided_at && when(a.decided_at), a.version].filter(Boolean).join(' · ')}</small>
      {a.decision_note && <p>“{a.decision_note}”</p>}
    </div>
  )
}

// Every decision and reopen, oldest first, each against the version it was about.
export function DecisionTrail({ events }) {
  if (!events.length) return null
  return (
    <details className="ad-trail">
      <summary>History ({events.length})</summary>
      <ol>
        {events.map((e) => (
          <li key={e.id}>
            <b>{e.actor_name || e.role}</b> {e.action === 'Approved' ? 'approved' : e.action === 'Reopened' ? 'reopened for review' : 'requested changes on'} <b>{e.version}</b>
            <small>{when(e.created_at)} · {e.role === 'Team' ? 'Agency' : 'Client'}</small>
            {e.note && <p>“{e.note}”</p>}
          </li>
        ))}
      </ol>
    </details>
  )
}

// The client's Approve / Request changes box. Sits at the top of the card so it is easy to reach on a phone.
export function DecideBox({ approval: a, openMust, onDone }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const go = async (decision) => {
    setErr('')
    if (decision === 'Changes requested' && !note.trim() && !openMust) { setErr('Say what needs to change, so your agency knows what to fix.'); return }
    setBusy(decision)
    try { await portal.decideApproval(a.id, decision, note.trim()); setNote(''); await onDone() } catch (e) { setErr(friendly(e).text) } finally { setBusy('') }
  }
  const id = `ad-n-${a.id}`
  return (
    <div className="ad-box">
      <p className="ad-ask">Your decision on <b>{a.version}</b></p>
      {openMust > 0 && <p className="pr-warn" role="note">{openMust} must-change {openMust === 1 ? 'note is' : 'notes are'} still open. You can approve once your agency has fixed {openMust === 1 ? 'it' : 'them'}.</p>}
      <label htmlFor={id} className="sr-only">Note for your agency</label>
      <textarea id={id} rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder={openMust ? 'Overall note for your agency (optional)' : 'Overall note for your agency (needed if you request changes)'} />
      <div className="ad-acts">
        <button type="button" className="dp-pill" disabled={Boolean(busy) || openMust > 0} onClick={() => go('Approved')}>{busy === 'Approved' ? 'Saving…' : `Approve ${a.version}`}</button>
        <button type="button" className="dp-pill dp-pill--light" disabled={Boolean(busy)} onClick={() => go('Changes requested')}>{busy === 'Changes requested' ? 'Saving…' : 'Request changes'}</button>
      </div>
      {err && <p className="rv-err" role="alert">{err}</p>}
      <small className="ad-fine">Your name, the time and this version are saved with your decision.</small>
    </div>
  )
}

// Agency side: start the next round after the client decided, usually with a new version name.
export function ReopenBox({ approval: a, onDone }) {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const next = (() => { const m = /^v(\d+)$/i.exec(a.version || ''); return m ? `v${Number(m[1]) + 1}` : '' })()
  if (!open) return <button type="button" className="dp-pill dp-pill--light" onClick={() => { setV(next); setOpen(true) }}>Send a new version</button>
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { await portal.reopenApproval(a.id, v.trim()); setOpen(false); await onDone() } catch (x) { setErr(friendly(x).text) } finally { setBusy(false) }
  }
  return (
    <form className="ad-reopen" onSubmit={go}>
      <label className="rv-field">New version name<input value={v} maxLength={12} onChange={(e) => setV(e.target.value)} placeholder={a.version} /></label>
      <button type="submit" className="dp-pill" disabled={busy}>{busy ? 'Sending…' : 'Send to client'}</button>
      <button type="button" className="dp-inline" onClick={() => setOpen(false)}>Cancel</button>
      {err && <p className="md-err" role="alert">{err}</p>}
      <small className="ad-fine">The client’s earlier decision stays in the history. Leave the name as it is to reopen the same version.</small>
    </form>
  )
}
