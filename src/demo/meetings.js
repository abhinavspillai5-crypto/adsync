import { useSyncExternalStore } from 'react'
import { CLIENTS } from './data.js'

// Client meetings for the public demo. In memory only (nothing is sent anywhere, a reload resets it). It lives outside the
// dashboard's React state so the client portal preview (#portal/<client>) and the agency's pages show the same list.
// A client can only ASK for a meeting (status "Requested"); only the agency can confirm, decline or schedule one.
export const TODAY_ISO = '2026-11-11' // the demo's "today"
export const KINDS = ['Video call', 'Phone call', 'In person']
export const SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00']

const seed = () => [
  { id: 'm1', client: 'monsoon', title: 'Festive campaign kickoff', kind: 'Video call', date: '2026-11-13', time: '11:00', note: 'Walk through the festive teaser plan.', status: 'Confirmed', by: 'agency', reply: '' },
  { id: 'm2', client: 'lumen', title: 'Q4 report walkthrough', kind: 'Video call', date: '2026-11-16', time: '15:00', note: 'Can we go through the reach numbers together?', status: 'Requested', by: 'client', reply: '' },
]
let items = seed()
let n = 100
const subs = new Set()
const emit = () => { items = [...items]; subs.forEach((f) => f()) }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max)
const validate = (clientId, f) => {
  if (!CLIENTS.some((c) => c.id === clientId)) return 'Unknown client.'
  const title = clean(f.title, 80)
  if (title.length < 2) return 'Give the meeting a short title.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date) || f.date < TODAY_ISO || Number.isNaN(Date.parse(f.date))) return 'Pick a date from today onwards.'
  if (!SLOTS.includes(f.time)) return 'Pick one of the time slots.'
  if (!KINDS.includes(f.kind)) return 'Pick how you would like to meet.'
  return ''
}
const make = (clientId, f, by, status) => ({ id: `m${++n}`, client: clientId, title: clean(f.title, 80), kind: f.kind, date: f.date, time: f.time, note: clean(f.note, 300), status, by, reply: '' })

export const meetings = {
  // Returns an error text, or '' when saved. A client request always starts as "Requested".
  request(clientId, f) {
    const err = validate(clientId, f); if (err) return err
    items = [make(clientId, f, 'client', 'Requested'), ...items]; emit(); return ''
  },
  // Agency only (the UI checks the role; the demo has no server). Returns the new meeting or an error string.
  schedule(clientId, f) {
    const err = validate(clientId, f); if (err) return { error: err }
    const m = make(clientId, f, 'agency', 'Confirmed'); items = [m, ...items]; emit(); return { meeting: m }
  },
  decide(id, status, reply = '') {
    if (!['Confirmed', 'Declined'].includes(status)) return null
    let out = null
    items = items.map((m) => { if (m.id !== id) return m; out = { ...m, status, reply: clean(reply, 200) }; return out })
    emit(); return out
  },
  reset() { items = seed(); emit() },
}
export const useMeetings = (clientId) => {
  const all = useSyncExternalStore(subscribe, () => items)
  return (clientId ? all.filter((m) => m.client === clientId) : all).slice().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
}
export const whenText = (m) => `${new Date(`${m.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })} · ${m.time}`
export const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
