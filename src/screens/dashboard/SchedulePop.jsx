import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SCHEDULE, TEAM, person } from '../../demo/data.js'

// Details for one event of "Today's schedule", opened from its arrow. It hovers over the dashboard
// (hover or click/tap/Enter), so the page you are on stays put; "Open in calendar" is the way out.
const WHO = { e1: ['abhi', 'nina'], e2: ['abhi', 'meera', 'rohan', 'sara', 'kabir', 'nina'], e3: ['kabir', 'meera', 'sara'], e4: ['meera', 'rohan', 'arjun'] }
const TONES = { blue: ['#e5ecff', '#2f4fd6'], green: ['#dff6ea', '#0e7a4a'], orange: ['#fff0e0', '#c2570c'], violet: ['#ece8ff', '#5b3fd6'] }
const KIND = { client: 'Client meeting', mine: 'Team' }

export default function SchedulePop({ ev, onClose, onEnter, onLeave, onCalendar, notify }) {
  const e = SCHEDULE.find((x) => x.id === ev.id)
  const ref = useRef(null)
  const [pos, setPos] = useState(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !ev.el?.isConnected) return
    const r = ev.el.getBoundingClientRect(); const w = el.offsetWidth; const h = el.offsetHeight
    let left = r.left - w - 12 // the schedule sits at the right edge: open towards the left
    let side = 'left'
    if (left < 8) { left = Math.min(innerWidth - w - 8, r.left); side = 'below' }
    let top = side === 'left' ? r.top + r.height / 2 - h / 2 : r.bottom + 10
    top = Math.max(8, Math.min(innerHeight - h - 8, top))
    setPos({ left, top, side, oy: Math.max(10, Math.min(h - 10, r.top + r.height / 2 - top)) })
  }, [ev.el, ev.id])
  useEffect(() => {
    const k = (x) => x.key === 'Escape' && onClose()
    const d = (x) => { if (ev.pinned && !ref.current?.contains(x.target) && !x.target.closest?.('.dz-ev-arrow, [data-name^="Event"]')) onClose() }
    const s = () => onClose()
    window.addEventListener('keydown', k); window.addEventListener('pointerdown', d); window.addEventListener('scroll', s, true); window.addEventListener('resize', s)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', d); window.removeEventListener('scroll', s, true); window.removeEventListener('resize', s) }
  }, [ev.pinned, onClose])
  if (!e) return null
  const [bg, fg] = TONES[e.tone] || TONES.violet
  const ids = WHO[e.id] || []
  return createPortal(
    <div ref={ref} className="dash-pop ev-pop" role="dialog" aria-label={`${e.title} details`} data-side={pos?.side} onPointerEnter={onEnter} onPointerLeave={onLeave}
      style={{ left: pos?.left ?? -999, top: pos?.top ?? -999, '--oy': `${pos?.oy ?? 20}px`, visibility: pos ? 'visible' : 'hidden' }}>
      <span className="ev-pop__tag" style={{ background: bg, color: fg }}>{KIND[e.kind] || 'Event'}</span>
      <h3>{e.title}</h3>
      <p className="ev-pop__row"><b>When</b><span>Wed, 11 Nov · {e.time}</span></p>
      <p className="ev-pop__row"><b>With</b><span>{e.who}</span></p>
      <div className="ev-pop__faces" aria-label="Attendees">
        {ids.slice(0, 5).map((id) => { const m = person(id) || TEAM[0]; return <img key={id} src={`./assets/dash/${m.avatar}.png`} alt={m.name} title={m.name} width="28" height="28" /> })}
        {ids.length > 5 && <span>+{ids.length - 5}</span>}
      </div>
      <div className="ev-pop__actions">
        <button type="button" className="ev-pop__btn ev-pop__btn--dark" onClick={onCalendar}>Open in calendar</button>
        <button type="button" className="ev-pop__btn" onClick={() => { notify?.('Reminders are turned off in the public demo'); onClose() }}>Remind me</button>
      </div>
      <p className="ev-pop__note">Sample data · nothing is sent</p>
    </div>,
    document.body,
  )
}
