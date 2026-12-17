import { useSyncExternalStore } from 'react'

// Agency pulse (demo): a weekly one-tap check-in for the team. Answers are anonymous by default; a person can choose
// to share their name. The owner only ever sees a GROUP summary, and nothing at all until at least MIN people answered
// that week, so a small team can't be unmasked. In memory only: nothing is sent anywhere and a reload resets it.
export const MIN_ANSWERS = 3
export const MOODS = [[1, 'Rough'], [2, 'Heavy'], [3, 'Okay'], [4, 'Good'], [5, 'Great']]
export const BLOCKERS = ['Unclear brief', 'Waiting on the client', 'Waiting on a teammate', 'Too many meetings', 'Too much work', 'Tool problems', 'Interruptions']
export const WEEKS = ['Wk 41', 'Wk 42', 'Wk 43', 'Wk 44', 'Wk 45', 'This week']

const h = (w, score, blockers = [], note = '', name = '') => ({ week: w, score, blockers, note, name })
const seed = () => [
  h(0, 4, ['Too many meetings']), h(0, 4), h(0, 5), h(0, 3, ['Unclear brief']), h(0, 4), h(0, 4),
  h(1, 4, ['Waiting on the client']), h(1, 3, ['Waiting on the client', 'Too many meetings']), h(1, 4), h(1, 4), h(1, 3, ['Unclear brief']), h(1, 5),
  h(2, 3, ['Waiting on the client']), h(2, 3, ['Too much work']), h(2, 4), h(2, 3, ['Waiting on the client', 'Unclear brief']), h(2, 4), h(2, 3),
  h(3, 3, ['Too much work', 'Waiting on the client']), h(3, 2, ['Too much work'], 'Three launches in one week is a lot.'), h(3, 3, ['Waiting on the client']), h(3, 4), h(3, 3, ['Too many meetings']), h(3, 2, ['Too much work', 'Interruptions']),
  h(4, 3, ['Waiting on the client', 'Waiting on a teammate']), h(4, 2, ['Waiting on the client'], 'Still no feedback on the festive reels, so I cannot move on.'), h(4, 3, ['Too much work']), h(4, 3, ['Waiting on the client']), h(4, 4), h(4, 2, ['Waiting on a teammate', 'Too much work'], '', 'Rohan'),
  h(5, 3, ['Waiting on the client']), h(5, 2, ['Waiting on the client', 'Too much work']),
]
let items = seed()
let mine = new Set() // people who have already answered this week
const subs = new Set()
const emit = () => { items = [...items]; mine = new Set(mine); subs.forEach((f) => f()) }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max)

export const pulse = {
  // One answer per person per week. Returns '' when saved, else an error text. The person id is only used to stop a second
  // answer; it is never stored next to the answer.
  submit(person, { score, blockers, note, share, name }) {
    if (!person) return 'Only team members can answer.'
    if (mine.has(person)) return 'You already answered this week. Thank you!'
    if (!MOODS.some(([n]) => n === Number(score))) return 'Pick how your week was.'
    const b = [...new Set((blockers || []).filter((x) => BLOCKERS.includes(x)))].slice(0, 3)
    items = [...items, { week: 5, score: Number(score), blockers: b, note: clean(note, 200), name: share ? clean(name, 60) : '' }]
    mine.add(person); emit(); return ''
  },
  answered: (person) => mine.has(person),
  reset() { items = seed(); mine = new Set(); emit() },
}
export const usePulse = () => useSyncExternalStore(subscribe, () => items)
export const useAnswered = (person) => useSyncExternalStore(subscribe, () => mine.has(person))

// Group summary per week. A week with fewer than MIN_ANSWERS answers shows nothing (hidden: true).
export const summary = (all) => WEEKS.map((label, w) => {
  const list = all.filter((x) => x.week === w)
  if (list.length < MIN_ANSWERS) return { label, n: list.length, hidden: true }
  const avg = list.reduce((s, x) => s + x.score, 0) / list.length
  const counts = {}
  list.forEach((x) => x.blockers.forEach((b) => { counts[b] = (counts[b] || 0) + 1 }))
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])
  return { label, n: list.length, avg: Math.round(avg * 10) / 10, top, notes: list.filter((x) => x.note).map((x) => ({ text: x.note, name: x.name })) }
})
