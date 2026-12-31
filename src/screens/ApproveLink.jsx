import { useCallback, useEffect, useState } from 'react'
import { friendly, reviewLink } from '../lib/supabase.js'
import { isPast, longDay } from '../lib/replyBy.js'
import RealProof from '../demo/RealProof.jsx'
import { DecideBox, DecisionLine, DecisionTrail } from '../demo/ApprovalDecision.jsx'

// The client's review page. Order on a phone: name, the design and its pins, then the decision.
// The client's review page, opened from the agency's link: #approve/<key>. No account, no password.
// The link shows ONE item. The database checks the key on every call (supabase/review_links.sql); this page only shows
// what it gets back. The name the client types is saved with their feedback and decision, marked "review link".
const readToken = () => decodeURIComponent(window.location.hash.slice(1).split('/')[1] || '')
const NAME_KEY = 'adsync.reviewer-name'
const day = (t) => (t ? new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '')

export default function ApproveLink() {
  const [token, setToken] = useState(readToken)
  const [item, setItem] = useState(null)
  const [err, setErr] = useState('')
  const [due, setDue] = useState('')
  const [name, setName] = useState(() => { try { return localStorage.getItem(NAME_KEY) || '' } catch { return '' } })
  const load = useCallback(async () => {
    if (!token) { setErr('This link is incomplete. Open the full link your agency sent you.'); return }
    try { const [view, by] = await Promise.all([reviewLink.view(token), reviewLink.replyBy(token)]); setItem(view); setDue(by); setErr('') } catch (e) { setItem(null); setErr(friendly(e).text) }
  }, [token])
  useEffect(() => { load() }, [load])
  useEffect(() => { const on = () => setToken(readToken()); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  useEffect(() => { document.title = item ? `Review: ${item.title}` : 'Review' }, [item])
  const keep = (v) => { setName(v); try { localStorage.setItem(NAME_KEY, v.trim().slice(0, 60)) } catch { /* private mode */ } }
  const who = () => {
    const n = name.trim()
    if (n.length < 2) { document.getElementById('al-name')?.focus(); throw new Error('Type your name in the “Your name” box first, so your agency knows who this is.') }
    return n.slice(0, 60)
  }

  const a = item
  const open = a && !a.decision && a.stage === 'Client review'
  const openMust = a ? a.pins.filter((p) => p.kind === 'must' && p.status === 'Open').length : 0
  const brand = a?.client?.brand_a || '#1240e0'
  return (
    <main className="rv al" style={{ '--al-brand': brand }}>
      <header className="rv-top"><span className="rv-brand">{a?.client?.agency || 'ADSYNC'}</span><span>{a ? `Review for ${a.client.name}` : 'Design review'}</span></header>
      {!a ? (
        <section className="rv-card al-card" aria-live="polite">
          {err ? <><h1>This link can’t be opened</h1><p className="rv-sub">{err}</p></> : <p className="rv-sub" role="status">Opening your review…</p>}
        </section>
      ) : (
        <section className="rv-card al-card" aria-labelledby="al-t">
          <p className="al-kicker">{[a.client.name, a.kind].filter(Boolean).join(' · ')}</p>
          <h1 id="al-t">{a.title}</h1>
          <p className="rv-sub">Version <b>{a.version}</b>{open ? ' is waiting for your decision.' : a.decision ? '' : ' is not ready for review yet.'}</p>
          {open && due && <p className="al-due">{isPast(due) ? `Your agency asked for a reply by ${longDay(due)}. You can still answer.` : <>Please reply by <b>{longDay(due)}</b></>}</p>}
          {a.note && <p className="al-note">{a.note}</p>}
          {open && (
            <label className="al-name" htmlFor="al-name">
              <span>Your name <small>(your agency sees it with your feedback)</small></span>
              <input id="al-name" value={name} maxLength={60} autoComplete="name" placeholder="e.g. Priya" onChange={(e) => keep(e.target.value)} />
            </label>
          )}
          <DecisionLine approval={a} />
          <RealProof approval={a} pins={a.pins} role="Client" files={a.files} onChanged={load} fileUrl={(path) => reviewLink.fileUrl(token, path)}
            addPin={(_, kind, body, spot) => reviewLink.pin(token, who(), kind, body, spot)} />
          {open && <DecideBox approval={a} openMust={openMust} onDone={load} decide={(d, note) => reviewLink.decide(token, who(), d, note)}
            fine="Your name, the time and this version are saved with your decision, marked as sent through a review link." />}
          {a.decision === 'Changes requested' && <p className="ad-next">Your agency is making the changes. Open this same link again to see the new version.</p>}
          {a.decision === 'Approved' && <p className="ad-next">Your approval is saved. Your agency sees it in ADSYNC.</p>}
          <DecisionTrail events={a.events} />
        </section>
      )}
      <p className="rv-foot">{a ? `This link opens only this item and works until ${day(a.expires_at)}. No account needed.` : 'Review links open one item and expire after a few days.'}</p>
    </main>
  )
}
