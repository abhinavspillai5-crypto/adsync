import { useEffect, useRef } from 'react'
import { NOTIFICATIONS, SCHEDULE, client, project } from '../demo/data.js'

// The bell's glass popup: what needs you today, in the order you'd act on it. Everything is
// sample data; each row opens the page it belongs to and nothing is sent anywhere.
export function attention(demo) {
  const approvals = demo.approvals.filter((a) => !a.decision)
  const overdue = demo.tasks.filter((t) => t.dueKey < 0 && t.status !== 'Done')
  return { approvals, overdue, events: SCHEDULE }
}

function Row({ tone, title, meta, onClick, i }) {
  return (
    <button type="button" className="np-row" style={{ '--i': i }} onClick={onClick}>
      <i className={`np-dot np-dot--${tone}`} aria-hidden="true" />
      <span><b>{title}</b><small>{meta}</small></span>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="m5 3 4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  )
}

export default function NotifyPanel({ demo, go, read, onRead, onClose }) {
  const ref = useRef(null)
  const { approvals, overdue, events } = attention(demo)
  useEffect(() => {
    const d = (e) => { if (!ref.current?.contains(e.target) && !e.target.closest('.dash-bell')) onClose() }
    window.addEventListener('pointerdown', d)
    return () => window.removeEventListener('pointerdown', d)
  }, [onClose])
  let i = 0
  const section = (label, count, rows) => rows.length > 0 && (
    <section className="np-sec" aria-label={label}>
      <h3>{label} <span>{count}</span></h3>
      {rows}
    </section>
  )
  const total = approvals.length + overdue.length + events.length
  return (
    <div ref={ref} className="dash-pop dash-notes np" role="dialog" aria-label="Notifications">
      <div className="np-head">
        <h2>Notifications</h2>
        <button type="button" className="np-read" onClick={onRead} disabled={read}>{read ? 'All caught up' : 'Mark all read'}</button>
      </div>
      <div className="np-body">
        {section('Approvals due', approvals.length, [
          ...approvals.slice(0, 3).map((a) => (
            <Row key={a.id} i={i++} tone="orange" title={a.title} meta={`${client(a.client).name} · ${a.stage}`} onClick={() => go('approvals')} />
          )),
          ...(approvals.length > 3 ? [<button key="more" type="button" className="np-more" onClick={() => go('approvals')}>+{approvals.length - 3} more in Approvals</button>] : []),
        ])}
        {section('Overdue tasks', overdue.length, overdue.map((t) => (
          <Row key={t.id} i={i++} tone="red" title={t.title} meta={`${project(t.project)?.name} · was due ${t.due.replace(/ 2026$/, '')}`} onClick={() => go(`tasks/${t.id}`)} />
        )))}
        {section('Today’s events', events.length, events.map((e) => (
          <Row key={e.id} i={i++} tone="blue" title={e.title} meta={`${e.time} · ${e.who}`} onClick={() => go('content-calendar/day')} />
        )))}
        {!total && <p className="np-empty">Nothing needs you right now.</p>}
        <section className="np-sec np-sec--act" aria-label="Recent activity">
          <h3>Recent activity</h3>
          {NOTIFICATIONS.map((n) => <p key={n.id}>{n.text}<small>{n.when}</small></p>)}
        </section>
      </div>
      <p className="np-note">Sample data · demo only</p>
    </div>
  )
}
