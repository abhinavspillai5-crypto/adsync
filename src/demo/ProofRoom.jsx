import { useRef, useState } from 'react'
import BrandArt from '../components/BrandArt.jsx'
import { KINDS, pins, tally, usePins } from './pins.js'

// The creative with pins on it. Click the picture (or use the button) to drop a pin, say whether it is a must-change or
// just your taste, and write the comment. The team marks pins done; the client cannot close their own must-change.
export default function ProofRoom({ a, role, who }) {
  const list = usePins(a.id)
  const t = tally(list)
  const box = useRef(null)
  const [draft, setDraft] = useState(null) // { x, y }
  const [kind, setKind] = useState('')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [hot, setHot] = useState('')
  const locked = Boolean(a.decision) && role === 'Client'
  const place = (e) => {
    if (locked || e.target.closest('.pr-pin')) return
    const r = box.current.getBoundingClientRect()
    setDraft({ x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) }); setErr('')
  }
  const save = (e) => {
    e.preventDefault()
    const m = pins.add(a.id, { ...draft, kind, text, by: who, role })
    if (m) return setErr(m)
    setDraft(null); setKind(''); setText(''); setErr('')
  }
  return (
    <section className="pr" aria-label="Proof room">
      <div className="pr-sum" role="status">
        <span className="pr-chip pr-chip--must">{t.must} must-change open</span>
        <span className="pr-chip pr-chip--taste">{t.taste} taste</span>
        {t.done > 0 && <span className="pr-chip pr-chip--done">{t.done} done</span>}
        {!locked && <button type="button" className="dp-link" onClick={() => { setDraft({ x: 50, y: 50 }); setErr('') }}>Drop a pin in the middle</button>}
      </div>
      <div className={`pr-stage${locked ? '' : ' pr-stage--live'}`} ref={box} onClick={place}>
        <div className="ap-preview"><BrandArt brand={a.client} /><span className="ap-preview__tag">{a.kind} · {a.version}</span></div>
        {list.map((p, i) => (
          <button key={p.id} type="button" className={`pr-pin pr-pin--${p.kind}${p.status === 'Resolved' ? ' is-done' : ''}${hot === p.id ? ' is-hot' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-label={`Pin ${i + 1}, ${KINDS[p.kind]}: ${p.text}`} onClick={(e) => { e.stopPropagation(); setHot(hot === p.id ? '' : p.id); document.getElementById(`pr-i-${p.id}`)?.scrollIntoView?.({ block: 'nearest' }) }}>{i + 1}</button>
        ))}
        {draft && <span className="pr-pin pr-pin--draft" style={{ left: `${draft.x}%`, top: `${draft.y}%` }} aria-hidden="true">+</span>}
      </div>
      {!locked && !draft && <p className="pr-hint">Click the picture to leave a pin where you want something changed.</p>}
      {draft && (
        <form className="pr-form" onSubmit={save} noValidate>
          <fieldset>
            <legend>What kind of comment is this?</legend>
            {Object.entries(KINDS).map(([k, label]) => (
              <button key={k} type="button" className={`chip chip--pill pr-kind pr-kind--${k}`} aria-pressed={kind === k} onClick={() => { setKind(k); setErr('') }}>{label}</button>
            ))}
            <small>{kind === 'must' ? 'We cannot be approved until this is fixed.' : kind === 'taste' ? 'The team may take it or leave it.' : 'Pick one so the team knows how urgent it is.'}</small>
          </fieldset>
          <label className="sr-only" htmlFor={`pr-t-${a.id}`}>Pin comment</label>
          <textarea id={`pr-t-${a.id}`} rows={2} maxLength={300} value={text} placeholder="What should change here?" onChange={(e) => { setText(e.target.value); setErr('') }} aria-invalid={!!err} />
          {err && <p className="rv-err" role="alert">{err}</p>}
          <div className="dp-actions">
            <button type="submit" className="dp-pill">Add pin</button>
            <button type="button" className="dp-pill dp-pill--light" onClick={() => { setDraft(null); setErr('') }}>Cancel</button>
          </div>
        </form>
      )}
      {list.length > 0 && (
        <ol className="pr-list" aria-label="Pins">
          {list.map((p, i) => (
            <li key={p.id} id={`pr-i-${p.id}`} className={`pr-item${p.status === 'Resolved' ? ' is-done' : ''}${hot === p.id ? ' is-hot' : ''}`}>
              <span className={`pr-num pr-num--${p.kind}`}>{i + 1}</span>
              <span className="pr-body"><b>{KINDS[p.kind]}</b> <em>{p.by}{p.role === 'Team' ? ' · Team' : ''}</em><span>{p.text}</span></span>
              {p.status === 'Resolved' ? <span className="pr-chip pr-chip--done">{p.kind === 'taste' ? 'Noted' : 'Fixed'}</span> : null}
              {role === 'Team' && <button type="button" className="dp-link" onClick={() => pins.setStatus(p.id, p.status === 'Resolved' ? 'Open' : 'Resolved', role)}>{p.status === 'Resolved' ? 'Reopen' : p.kind === 'taste' ? 'Mark noted' : 'Mark fixed'}</button>}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
