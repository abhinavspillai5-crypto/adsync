import { useState } from 'react'
import { CLIENTS, PROJECTS } from './data.js'
import { DEFAULT_RATE, extras, money, useExtras } from './extras.js'
import { Badge } from './Pages.jsx'

// Pieces of the scope-creep guard shared by the client portal preview (client approves or declines a quote) and the
// agency pages (log a quote, withdraw it, turn an approved one into a task). Demo only: nothing is sent anywhere.
const blank = (project = '') => ({ project, title: '', detail: '', hours: '4', rate: String(DEFAULT_RATE) })

export function ExtraForm({ clientId, notify, onDone }) {
  const projects = PROJECTS.filter((p) => p.client === clientId && p.status !== 'Completed')
  const [f, setF] = useState(blank(projects[0]?.id))
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const proj = PROJECTS.find((p) => p.id === f.project)
  const amount = Math.round((Number(f.hours) || 0) * (Number(f.rate) || 0))
  const pct = proj && amount ? Math.max(1, Math.round((amount / proj.budget) * 100)) : 0
  const submit = (e) => {
    e.preventDefault()
    const m = extras.log(clientId, f)
    if (m) { setErr(m); return }
    setErr(''); setF(blank(projects[0]?.id)); onDone?.()
    notify?.('Quote sent to the client for approval (demo)')
  }
  if (!projects.length) return <p className="dp-empty">This client has no open project to quote against.</p>
  return (
    <form className="mt-form" onSubmit={submit}>
      <label className="dp-field"><span>Project</span><select value={f.project} onChange={set('project')}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label className="dp-field"><span>What extra did they ask for?</span><input value={f.title} maxLength={80} onChange={set('title')} placeholder="e.g. Three extra 15-second cut-downs" required /></label>
      <label className="dp-field"><span>Details <small>(optional)</small></span><textarea rows={2} maxLength={300} value={f.detail} onChange={set('detail')} placeholder="What was asked, and when" /></label>
      <div className="mt-row">
        <label className="dp-field"><span>Hours</span><input type="number" min="0.5" max="200" step="0.5" value={f.hours} onChange={set('hours')} required /></label>
        <label className="dp-field"><span>Rate per hour (₹)</span><input type="number" min="500" max="20000" step="100" value={f.rate} onChange={set('rate')} required /></label>
      </div>
      <p className="ex-sum" aria-live="polite"><b>{money(amount)}</b>{pct ? ` · ${pct}% of the ${proj.name} budget` : ''}</p>
      {err && <p className="rv-err" role="alert">{err}</p>}
      <button type="submit" className="dp-pill">Send quote to client</button>
    </form>
  )
}

// One quote per row. `onDecide` (client only) shows Approve / Decline on quotes still waiting. `agency` shows Withdraw and Add-as-task.
export function ExtraList({ items, showClient, onDecide, agency, onWithdraw, onTask, empty }) {
  if (!items.length) return <p className="dp-empty">{empty || 'No extra-work quotes yet.'}</p>
  return items.map((x) => (
    <div key={x.id} className="mt-item ex-item">
      <span className="mt-when"><b>{money(x.amount)}</b><small>{x.hours} h × {money(x.rate)}</small></span>
      <span className="mt-main"><b>{x.title}</b><small>{showClient ? `${CLIENTS.find((c) => c.id === x.client)?.name} · ` : ''}{PROJECTS.find((p) => p.id === x.project)?.name}{x.detail ? ` · ${x.detail}` : ''}</small></span>
      <Badge>{x.status === 'Quoted' ? 'Waiting for approval' : x.status}</Badge>
      {onDecide && x.status === 'Quoted' && (
        <span className="mt-acts">
          <button type="button" className="dp-pill" onClick={() => onDecide(x, 'Approved')}>Approve {money(x.amount)}</button>
          <button type="button" className="dp-pill dp-pill--light" onClick={() => onDecide(x, 'Declined')}>Decline</button>
        </span>
      )}
      {agency && (x.status === 'Quoted' || (x.status === 'Approved' && !x.taskAdded)) && (
        <span className="mt-acts">
          {x.status === 'Quoted' && <button type="button" className="dp-pill dp-pill--light" onClick={() => onWithdraw(x)}>Withdraw</button>}
          {x.status === 'Approved' && !x.taskAdded && <button type="button" className="dp-pill" onClick={() => onTask(x)}>Add as a task</button>}
        </span>
      )}
    </div>
  ))
}

// Agency view of one client's extra work (client page) or everyone's (Extras page).
export function AgencyExtras({ clientId, canQuote, addTask, notify }) {
  const list = useExtras(clientId)
  const [open, setOpen] = useState(false)
  const toTask = (x) => {
    if (addTask?.({ title: `Extra: ${x.title}`, project: x.project, people: [], priority: 'Medium' })) { extras.taskAdded(x.id); notify?.('Added to the task board (demo)') }
  }
  return (
    <>
      <ExtraList items={list} showClient={!clientId} agency={canQuote} onWithdraw={(x) => { extras.withdraw(x.id); notify?.('Quote withdrawn (demo)') }} onTask={toTask} empty="No extra-work quotes yet. When a client asks for something new, quote it before starting." />
      {canQuote && clientId && (
        <>
          <button type="button" className="dp-pill dp-pill--light mt-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? 'Close' : 'Quote extra work'}</button>
          {open && <ExtraForm clientId={clientId} notify={notify} onDone={() => setOpen(false)} />}
        </>
      )}
    </>
  )
}
