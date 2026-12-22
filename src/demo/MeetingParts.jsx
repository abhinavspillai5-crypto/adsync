import { useState } from 'react'
import { KINDS, SLOTS, TODAY_ISO, meetings, toMinutes, useMeetings, whenText } from './meetings.js'
import { CLIENTS } from './data.js'
import { Badge } from './Pages.jsx'

// Meeting pieces shared by the client portal preview (the client asks) and the agency pages (the agency schedules,
// confirms or declines). Nothing here is sent anywhere: the public demo keeps it in memory.
const blank = { title: '', kind: KINDS[0], date: '', time: SLOTS[0], note: '' }

// `onSubmit` (real portal only): async (fields) => error text or ''. Without it the form writes to the in-memory demo store.
export function MeetingForm({ clientId, mode, onDone, notify, onSubmit }) {
  const [f, setF] = useState(blank)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const ask = mode === 'request'
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (onSubmit) {
      setBusy(true)
      const m = await onSubmit(f).catch((x) => x?.message || 'Could not send that. Try again.')
      setBusy(false)
      if (m) { setErr(m); return }
      setErr(''); setF(blank); onDone?.(null); return
    }
    const r = ask ? meetings.request(clientId, f) : meetings.schedule(clientId, f)
    const msg = ask ? r : r.error
    if (msg) { setErr(msg); return }
    setErr(''); setF(blank)
    onDone?.(ask ? null : r.meeting)
    notify?.(ask ? 'Meeting request sent to the agency (demo)' : 'Meeting scheduled and added to the calendar (demo)')
  }
  return (
    <form className="mt-form" onSubmit={submit}>
      <label className="dp-field"><span>What is it about?</span><input value={f.title} maxLength={80} onChange={set('title')} placeholder="e.g. Review Diwali creatives" required /></label>
      <div className="mt-row">
        <label className="dp-field"><span>Date</span><input type="date" min={onSubmit ? new Date().toLocaleDateString('en-CA') : TODAY_ISO} value={f.date} onChange={set('date')} required /></label>
        <label className="dp-field"><span>Time</span><select value={f.time} onChange={set('time')}>{SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
        <label className="dp-field"><span>How</span><select value={f.kind} onChange={set('kind')}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
      </div>
      <label className="dp-field"><span>Note <small>(optional)</small></span><textarea rows={2} maxLength={300} value={f.note} onChange={set('note')} placeholder="Anything we should prepare?" /></label>
      {err && <p className="rv-err" role="alert">{err}</p>}
      <button type="submit" className="dp-pill" disabled={busy}>{ask ? 'Request meeting' : 'Schedule meeting'}</button>
    </form>
  )
}

// One meeting per line. `onDecide` (agency only) shows Confirm / Decline on requests.
export function MeetingList({ items, showClient, onDecide, empty, names }) {
  const name = (id) => names?.[id] || CLIENTS.find((c) => c.id === id)?.name || id
  if (!items.length) return <p className="dp-empty">{empty || 'No meetings yet.'}</p>
  return items.map((m) => (
    <div key={m.id} className="mt-item">
      <span className="mt-when"><b>{whenText(m)}</b><small>{m.kind}</small></span>
      <span className="mt-main"><b>{m.title}</b><small>{showClient ? `${name(m.client)} · ` : ''}{m.by === 'client' ? 'Requested by client' : 'Set up by agency'}{m.note ? ` · ${m.note}` : ''}</small></span>
      <Badge>{m.status}</Badge>
      {onDecide && m.status === 'Requested' && (
        <span className="mt-acts">
          <button type="button" className="dp-pill" onClick={() => onDecide(m, 'Confirmed')}>Confirm</button>
          <button type="button" className="dp-pill dp-pill--light" onClick={() => onDecide(m, 'Declined')}>Decline</button>
        </span>
      )}
    </div>
  ))
}

// Agency view of one client's meetings (client detail page) or of every client's (Meetings page).
export function AgencyMeetings({ clientId, canSchedule, saveEvent, notify }) {
  const list = useMeetings(clientId)
  const [open, setOpen] = useState(false)
  const toCalendar = (m) => saveEvent?.({
    id: `ev-${m.id}`, title: m.title, cat: 'meeting', date: m.date, start: toMinutes(m.time), end: toMinutes(m.time) + 45,
    client: CLIENTS.find((c) => c.id === m.client)?.name || 'Internal', project: 'General', people: ['AB'], done: false,
  })
  const decide = (m, status) => {
    const out = meetings.decide(m.id, status)
    if (out && status === 'Confirmed') { toCalendar(out); notify?.('Meeting confirmed and added to the calendar (demo)') } else if (out) notify?.('Meeting declined (demo)')
  }
  return (
    <>
      <MeetingList items={list} showClient={!clientId} onDecide={canSchedule ? decide : undefined} empty="No meetings or requests yet." />
      {canSchedule && clientId && (
        <>
          <button type="button" className="dp-pill dp-pill--light mt-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? 'Close' : 'Schedule a meeting'}</button>
          {open && <MeetingForm clientId={clientId} mode="schedule" notify={notify} onDone={(m) => { if (m) toCalendar(m); setOpen(false) }} />}
        </>
      )}
    </>
  )
}
