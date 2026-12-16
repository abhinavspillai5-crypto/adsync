import { useSyncExternalStore } from 'react'
import { CLIENTS, PROJECTS } from './data.js'

// Extra-work quotes for the public demo (scope-creep guard). In memory only: nothing is sent, a reload resets it. Like meetings,
// it lives outside the dashboard's React state so the client portal preview and the agency pages show the same list.
// Only the agency can log or withdraw a quote; only the client can approve or decline one, and only while it is "Quoted".
export const DEFAULT_RATE = 2500 // demo hourly rate, in rupees
export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`

const seed = () => [
  { id: 'x1', client: 'monsoon', project: 'p-festive', title: 'Three extra 15-second cut-downs', detail: 'Asked for after the reels were approved: three shorter versions for Stories.', hours: 12, rate: 2500, amount: 30000, status: 'Quoted', taskAdded: false },
  { id: 'x2', client: 'lumen', project: 'p-lumen-report', title: 'Competitor benchmark page', detail: 'One extra page comparing reach with two competitors.', hours: 6, rate: 2500, amount: 15000, status: 'Approved', taskAdded: false },
]
let items = seed()
let n = 100
const subs = new Set()
const emit = () => { items = [...items]; subs.forEach((f) => f()) }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max)

export const validate = (clientId, f) => {
  const p = PROJECTS.find((x) => x.id === f.project)
  if (!CLIENTS.some((c) => c.id === clientId) || !p || p.client !== clientId) return 'Pick one of this client’s projects.'
  if (clean(f.title, 80).length < 2) return 'Give the extra work a short title.'
  const h = Number(f.hours), r = Number(f.rate)
  if (!Number.isFinite(h) || h < 0.5 || h > 200) return 'Estimate between 0.5 and 200 hours.'
  if (!Number.isFinite(r) || r < 500 || r > 20000) return 'The hourly rate should be between ₹500 and ₹20,000.'
  return ''
}
export const extras = {
  // Agency only (the UI checks the role; the demo has no server). Returns '' when logged, else an error text.
  log(clientId, f) {
    const err = validate(clientId, f); if (err) return err
    const hours = Math.round(Number(f.hours) * 2) / 2, rate = Math.round(Number(f.rate))
    items = [{ id: `x${++n}`, client: clientId, project: f.project, title: clean(f.title, 80), detail: clean(f.detail, 300), hours, rate, amount: Math.round(hours * rate), status: 'Quoted', taskAdded: false }, ...items]
    emit(); return ''
  },
  // Client decision. Only a quote that is still "Quoted" can be decided, and once decided it stays decided.
  decide(id, status) {
    if (!['Approved', 'Declined'].includes(status)) return false
    let ok = false
    items = items.map((x) => { if (x.id !== id || x.status !== 'Quoted') return x; ok = true; return { ...x, status } })
    if (ok) emit(); return ok
  },
  withdraw(id) {
    let ok = false
    items = items.map((x) => { if (x.id !== id || x.status !== 'Quoted') return x; ok = true; return { ...x, status: 'Withdrawn' } })
    if (ok) emit(); return ok
  },
  taskAdded(id) { items = items.map((x) => (x.id === id && x.status === 'Approved' ? { ...x, taskAdded: true } : x)); emit() },
  reset() { items = seed(); emit() },
}
export const useExtras = (clientId) => {
  const all = useSyncExternalStore(subscribe, () => items)
  return clientId ? all.filter((x) => x.client === clientId) : all
}
export const totals = (list) => ({
  waiting: list.filter((x) => x.status === 'Quoted').reduce((s, x) => s + x.amount, 0),
  approved: list.filter((x) => x.status === 'Approved').reduce((s, x) => s + x.amount, 0),
  count: list.length,
})
