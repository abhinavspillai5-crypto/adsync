import { useState } from 'react'
import { friendly, portal } from '../lib/supabase.js'

// Proof room on a real approval: typed pins, each a "must change" or "my taste" note. Saved in the database
// (supabase/proof_pins.sql), which decides who wrote it and that only the agency can mark one fixed.
// There is no picture to pin to yet, so these are notes, not spots on an image.
const KINDS = { must: 'Must change', taste: 'My taste' }
export default function RealProof({ approval, pins, role, onChanged }) {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const list = pins.filter((p) => p.approval_id === approval.id)
  const must = list.filter((p) => p.kind === 'must' && p.status === 'Open').length
  const taste = list.filter((p) => p.kind === 'taste' && p.status === 'Open').length
  const closed = Boolean(approval.decision) && role === 'Client'
  const save = async (e) => {
    e.preventDefault()
    if (!kind) return setErr('Say whether this is a must-change or just your taste.')
    if (text.trim().length < 2) return setErr('Write a short comment.')
    setBusy('new'); setErr('')
    try { await portal.addPin(approval.id, kind, text.trim().slice(0, 300)); setKind(''); setText(''); setOpen(false); await onChanged() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const flip = async (p) => {
    setBusy(p.id); setErr('')
    try { await portal.setPinStatus(p.id, p.status === 'Resolved' ? 'Open' : 'Resolved'); await onChanged() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  return (
    <div className="pr pr--real" aria-label={`Feedback on ${approval.title}`}>
      <div className="pr-sum" role="status">
        <span className="pr-chip pr-chip--must">{must} must-change open</span>
        <span className="pr-chip pr-chip--taste">{taste} taste</span>
        {!closed && <button type="button" className="dp-link" aria-expanded={open} onClick={() => { setOpen((v) => !v); setErr('') }}>{open ? 'Close' : 'Add feedback +'}</button>}
      </div>
      {open && (
        <form className="pr-form" onSubmit={save} noValidate>
          <fieldset>
            <legend>What kind of comment is this?</legend>
            {Object.entries(KINDS).map(([k, label]) => <button key={k} type="button" className={`chip chip--pill pr-kind pr-kind--${k}`} aria-pressed={kind === k} onClick={() => { setKind(k); setErr('') }}>{label}</button>)}
            <small>{kind === 'must' ? 'This has to be fixed before it can be approved.' : kind === 'taste' ? 'The team may take it or leave it.' : 'Pick one so the team knows how urgent it is.'}</small>
          </fieldset>
          <label className="sr-only" htmlFor={`rp-${approval.id}`}>Feedback</label>
          <textarea id={`rp-${approval.id}`} rows={2} maxLength={300} value={text} placeholder="What should change?" onChange={(e) => { setText(e.target.value); setErr('') }} />
          <div className="dp-actions"><button type="submit" className="dp-pill" disabled={busy === 'new'}>{busy === 'new' ? 'Saving…' : 'Add'}</button></div>
        </form>
      )}
      {err && <p className="rv-err" role="alert">{err}</p>}
      {list.length > 0 && (
        <ol className="pr-list" aria-label="Feedback">
          {list.map((p, i) => (
            <li key={p.id} className={`pr-item${p.status === 'Resolved' ? ' is-done' : ''}`}>
              <span className={`pr-num pr-num--${p.kind}`}>{i + 1}</span>
              <span className="pr-body"><b>{KINDS[p.kind]}</b> <em>{p.author_name || p.role}{p.role === 'Team' ? ' · Team' : ''}</em><span>{p.body}</span></span>
              {p.status === 'Resolved' && <span className="pr-chip pr-chip--done">{p.kind === 'taste' ? 'Noted' : 'Fixed'}</span>}
              {role === 'Team' && <button type="button" className="dp-link" disabled={busy === p.id} onClick={() => flip(p)}>{p.status === 'Resolved' ? 'Reopen' : p.kind === 'taste' ? 'Mark noted' : 'Mark fixed'}</button>}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
