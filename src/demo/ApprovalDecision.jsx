import { useEffect, useState } from 'react'
import PersonFace from '../components/PersonFace.jsx'
import { askText, isoDay, linkDays, longDay } from '../lib/replyBy.js'
import { friendly, portal, reviewLink } from '../lib/supabase.js'

// Real approvals (supabase/approvals.sql). The database decides who may decide: only a client member, only while
// the item is in Client review and undecided, and never with must-change pins open. These parts only show it.
const when = (t) => (t ? new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '')

// "Approved by Priya on 12 Mar 2026, 4:10 pm · v2" plus the client's note.
export function DecisionLine({ approval: a, events = [] }) {
  if (!a.decision) return null
  const last = events.filter((e) => e.approval_id === a.id && e.action === a.decision).at(-1)
  const ok = a.decision === 'Approved'
  return (
    <div className={`ad-done ${ok ? 'ad-done--ok' : 'ad-done--warn'}`} role="note">
      <b>{a.decided_by_name && <PersonFace id={last?.actor_id} name={a.decided_by_name} />}{ok ? 'Approved' : 'Changes requested'}{a.decided_by_name ? ` by ${a.decided_by_name}` : ''}</b>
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
            <PersonFace id={e.actor_id} name={e.actor_name || e.role} /> <b>{e.actor_name || e.role}</b> {e.action === 'Approved' ? 'approved' : e.action === 'Reopened' ? 'reopened for review' : 'requested changes on'} <b>{e.version}</b>
            <small>{when(e.created_at)} · {e.role === 'Team' ? 'Agency' : 'Client'}</small>
            {e.note && <p>“{e.note}”</p>}
          </li>
        ))}
      </ol>
    </details>
  )
}

// The client's Approve / Request changes box. Sits at the top of the card so it is easy to reach on a phone.
export function DecideBox({ approval: a, openMust, onDone, decide, fine }) {
  // decide: a review link passes its own; a signed-in client decides as themselves.
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const go = async (decision) => {
    setErr('')
    if (decision === 'Changes requested' && !note.trim() && !openMust) { setErr('Say what needs to change, so your agency knows what to fix.'); return }
    setBusy(decision)
    try { await (decide ? decide(decision, note.trim()) : portal.decideApproval(a.id, decision, note.trim())); setNote(''); await onDone() } catch (e) { setErr(friendly(e).text) } finally { setBusy('') }
  }
  const id = `ad-n-${a.id}`
  return (
    <div className="ad-box">
      <p className="ad-ask">Your decision on <b>{a.version}</b></p>
      {openMust > 0 && <p className="pr-warn" role="note"><b>Not sent yet.</b> {openMust} must-change {openMust === 1 ? 'note is' : 'notes are'} saved. Press <b>Request changes</b> to send your answer. You can approve once your agency has fixed {openMust === 1 ? 'it' : 'them'}.</p>}
      <label htmlFor={id} className="sr-only">Note for your agency</label>
      <textarea id={id} rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder={openMust ? 'Overall note for your agency (optional)' : 'Overall note for your agency (needed if you request changes)'} />
      <div className="ad-acts">
        <button type="button" className="dp-pill" disabled={Boolean(busy) || openMust > 0} onClick={() => go('Approved')}>{busy === 'Approved' ? 'Saving…' : `Approve ${a.version}`}</button>
        <button type="button" className="dp-pill dp-pill--light" disabled={Boolean(busy)} onClick={() => go('Changes requested')}>{busy === 'Changes requested' ? 'Saving…' : 'Request changes'}</button>
      </div>
      {err && <p className="rv-err" role="alert">{err}</p>}
      <small className="ad-fine">{fine || 'Your name, the time and this version are saved with your decision.'}</small>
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

// Agency side: a link the client can open on their phone without an account (supabase/review_links.sql).
// The key is shown once, right after it is made: only its fingerprint is stored, so it can't be shown again.
export function ShareLinkBox({ approval: a }) {
  const [links, setLinks] = useState([])
  const [made, setMade] = useState('')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [due, setDue] = useState(a.reply_by || '')
  const [reminding, setReminding] = useState(false)
  useEffect(() => { setDue(a.reply_by || '') }, [a.id, a.reply_by])
  const saveDue = async (next) => {
    const before = due
    setDue(next); setErr('')
    try { await portal.setReplyBy(a.id, next) } catch (x) { setDue(before); setErr(friendly(x).text) }
  }
  const load = () => portal.loadReviewLinks(a.id).then(setLinks)
  useEffect(() => { load() }, [a.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const copy = async (url) => { try { await navigator.clipboard.writeText(url); setCopied(true) } catch { setCopied(false) } }
  // A reminder needs a link in the message. Old keys can't be read back, so it makes a fresh one if none is on screen.
  const make = async (remind) => {
    setBusy(remind ? 'remind' : 'make'); setErr(''); setCopied(false)
    try {
      if (!(remind && made)) { const url = reviewLink.url(await portal.createReviewLink(a.id, linkDays(due))); setMade(url); if (!remind) copy(url); await load() }
      setReminding(remind)
    } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const off = async (l) => {
    if (!window.confirm('Turn this link off? Anyone who has it will no longer be able to open this item.')) return
    setBusy(l.id); setErr('')
    try { await portal.revokeReviewLink(l.id); setMade(''); await load() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const msg = made ? askText(a, due, made, reminding) : ''
  return (
    <div className="sl">
      <label className="sl-due">
        <span>Reply by <small>(optional, your client sees it)</small></span>
        <input type="date" value={due} min={isoDay()} max={isoDay(29)} onChange={(e) => saveDue(e.target.value)} />
      </label>
      <div className="sl-row">
        <button type="button" className="dp-pill dp-pill--light" disabled={Boolean(busy)} onClick={() => make(false)}>{busy === 'make' ? 'Making link…' : 'Get review link'}</button>
        {links.length > 0 && <button type="button" className="dp-pill dp-pill--light" disabled={Boolean(busy)} onClick={() => make(true)}>{busy === 'remind' ? 'Writing…' : 'Write a reminder'}</button>}
        <small>The client opens it on their phone, no login.{due ? ` You asked for a reply by ${longDay(due)}.` : ''}</small>
      </div>
      {made && (
        <div className="sl-made" role="status">
          <label className="sr-only" htmlFor={`sl-${a.id}`}>Review link</label>
          <input id={`sl-${a.id}`} readOnly value={made} onFocus={(e) => e.target.select()} />
          {reminding && <p className="sl-msg">{msg}</p>}
          <div className="sl-acts">
            <button type="button" className="dp-pill" onClick={() => copy(made)}>{copied ? 'Copied' : 'Copy link'}</button>
            <a className="dp-pill dp-pill--light" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">{reminding ? 'Send reminder on WhatsApp' : 'Send on WhatsApp'}</a>
          </div>
          <small>Send it now. For safety, ADSYNC keeps only a fingerprint of the link and can’t show it again. If you lose it, make a new one.</small>
        </div>
      )}
      {links.length > 0 && (
        <ul className="sl-list" aria-label="Working review links">
          {links.map((l) => (
            <li key={l.id}>
              <span>Link made {when(l.created_at)} · works until {when(l.expires_at)} · {l.last_opened_at ? `last opened ${when(l.last_opened_at)}` : 'not opened yet'}</span>
              <button type="button" className="dp-link" disabled={busy === l.id} onClick={() => off(l)}>Turn off</button>
            </li>
          ))}
        </ul>
      )}
      {err && <p className="rv-err" role="alert">{err}</p>}
    </div>
  )
}
