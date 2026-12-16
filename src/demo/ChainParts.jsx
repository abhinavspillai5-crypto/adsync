import { useEffect, useRef, useState } from 'react'

// Shared pieces of the task window (demo and real): the animated progress track and the one-tap people picker.

// steps: [{ key, label, state: 'done' | 'up' | 'wait' | 'all', hint }]. The line fills up to the person who is up now;
// a finished step pops, the person up now pulses. With "everyone at once" there is no line, just the people.
export function ChainTrack({ steps }) {
  const done = steps.filter((s) => s.state === 'done').length
  const prev = useRef(done)
  const [just, setJust] = useState(-1)
  const upRef = useRef(null)
  useEffect(() => {
    if (done > prev.current) { setJust(done - 1); const t = setTimeout(() => setJust(-1), 900); prev.current = done; return () => clearTimeout(t) }
    prev.current = done
    return undefined
  }, [done])
  useEffect(() => { upRef.current?.scrollIntoView?.({ inline: 'center', block: 'nearest' }) }, [done])
  const chain = steps.some((s) => s.state === 'up' || s.state === 'wait' || s.state === 'done')
  const W = 92
  return (
    <div className="ct" role="group" aria-label={`Progress: ${done} of ${steps.length} done`}>
      <ol className="ct-track" style={{ '--w': `${W}px`, gridTemplateColumns: `repeat(${steps.length}, ${W}px)` }}>
        {chain && steps.length > 1 && (
          <>
            <span className="ct-line" style={{ left: W / 2, width: (steps.length - 1) * W }} aria-hidden="true" />
            <span className="ct-fill" style={{ left: W / 2, width: Math.min(done, steps.length - 1) * W }} aria-hidden="true" />
          </>
        )}
        {steps.map((s, i) => (
          <li key={s.key} ref={s.state === 'up' ? upRef : null} className={`ct-node is-${s.state}${just === i ? ' is-just' : ''}`}>
            <span className="ct-dot" aria-hidden="true">{s.state === 'done' ? '✓' : s.label.slice(0, 1)}</span>
            <b>{s.label}</b>
            <small>{s.state === 'done' ? 'Done' : s.state === 'up' ? 'Up now' : s.state === 'wait' ? 'Waiting' : ''}</small>
          </li>
        ))}
      </ol>
      <div className="ct-bar" aria-hidden="true"><span style={{ width: `${steps.length ? Math.round((done / steps.length) * 100) : 0}%` }} /></div>
    </div>
  )
}

// One tap to add: every teammate not already on the task is a button. Long lists get a search box.
export function PickPeople({ options, onPick, onAll, busy, free }) {
  const [q, setQ] = useState('')
  const [typed, setTyped] = useState('')
  const list = options.filter((o) => `${o.name} ${o.role || ''}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className="pp">
      {options.length > 10 && <input className="pp-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${options.length} people`} aria-label="Search people" />}
      <div className="pp-chips">
        {list.slice(0, 40).map((o) => (
          <button key={o.id} type="button" className="pp-chip" disabled={busy} onClick={() => onPick(o)}><span aria-hidden="true">+</span>{o.name}</button>
        ))}
        {!list.length && <small className="dp-muted">{options.length ? 'No one matches.' : free ? 'Type a name below.' : 'Everyone is already on this task.'}</small>}
      </div>
      {onAll && options.length > 1 && !q && <button type="button" className="dp-inline pp-all" disabled={busy} onClick={onAll}>Add all {options.length}</button>}
      {free && (
        <form className="pp-free" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) { onPick({ name: typed.trim() }); setTyped('') } }}>
          <input value={typed} maxLength={80} onChange={(e) => setTyped(e.target.value)} placeholder="Or type a name" aria-label="Type a name" />
          <button type="submit" className="dp-pill dp-pill--light" disabled={busy || !typed.trim()}>Add</button>
        </form>
      )}
    </div>
  )
}
