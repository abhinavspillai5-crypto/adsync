import { useSyncExternalStore } from 'react'

// Proof room pins (demo). A pin is a comment stuck to a spot on the creative, and it MUST say what kind of comment it is:
//   "must"  = a change the client needs before they can approve
//   "taste" = a personal preference the team may take or leave
// That one choice ends the endless revision loop: the team can tell blockers from opinions at a glance.
// In memory only (nothing is sent), outside the dashboard's React state so the client review page and the agency page share it.
export const KINDS = { must: 'Must change', taste: 'My taste' }
const seed = () => [
  { id: 'pn1', approval: 'a1', x: 72, y: 28, kind: 'must', text: 'Can the logo sit a little higher on the story crop?', by: 'Priya Raman', role: 'Client', status: 'Open' },
  { id: 'pn2', approval: 'a1', x: 28, y: 68, kind: 'taste', text: 'I would like the tagline a bit bolder, but fine either way.', by: 'Priya Raman', role: 'Client', status: 'Open' },
  { id: 'pn3', approval: 'a2', x: 52, y: 40, kind: 'must', text: 'Frame 4 still shows the old price.', by: 'Priya Raman', role: 'Client', status: 'Open' },
]
let items = seed()
let n = 100
const subs = new Set()
const emit = () => { items = [...items]; subs.forEach((f) => f()) }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max)
const inRange = (v) => Number.isFinite(v) && v >= 0 && v <= 100

export const pins = {
  // Returns '' when added, else an error text. Role is who is typing: only "Client" or "Team".
  add(approval, { x, y, kind, text, by, role }) {
    if (!inRange(Number(x)) || !inRange(Number(y))) return 'Click on the picture to place the pin.'
    if (!KINDS[kind]) return 'Say whether this is a must-change or just your taste.'
    const t = clean(text, 300)
    if (t.length < 2) return 'Write a short comment for the pin.'
    if (!['Client', 'Team'].includes(role)) return 'Unknown role.'
    items = [...items, { id: `pn${++n}`, approval, x: Math.round(Number(x) * 10) / 10, y: Math.round(Number(y) * 10) / 10, kind, text: t, by: clean(by, 60) || role, role, status: 'Open' }]
    emit(); return ''
  },
  // Only the team marks a pin done (or reopens it); the client cannot close their own blocker.
  setStatus(id, status, role) {
    if (role !== 'Team' || !['Open', 'Resolved'].includes(status)) return false
    items = items.map((p) => (p.id === id ? { ...p, status } : p)); emit(); return true
  },
  reset() { items = seed(); emit() },
}
export const usePins = (approval) => {
  const all = useSyncExternalStore(subscribe, () => items)
  return all.filter((p) => p.approval === approval)
}
export const tally = (list) => ({
  must: list.filter((p) => p.kind === 'must' && p.status === 'Open').length,
  taste: list.filter((p) => p.kind === 'taste' && p.status === 'Open').length,
  done: list.filter((p) => p.status === 'Resolved').length,
})
