import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { APPROVALS, PROJECTS, TASKS } from './data.js'
import { CAL_EVENTS } from './calendar-data.js'

// A few starting comments so the review thread isn't empty on first open.
const SEED_COMMENTS = {
  a1: [{ id: 'c1', by: 'Priya Raman', role: 'Client', text: 'Love the colours. Can the logo sit a little higher on the story crop?', when: '2 Nov, 4:10 PM' }],
  a2: [{ id: 'c2', by: 'Rohan Das', role: 'Team', text: 'Frame 4 now uses the approved caption.', when: '31 Oct, 11:20 AM' }],
}
const stamp = () => 'Just now'

// Demo state lives in memory only: nothing is sent anywhere and nothing is written to
// storage, so a reload (or "Reset demo") always returns to the same sample data.
const DemoCtx = createContext(null)

const fresh = () => ({
  tasks: TASKS.map((t) => ({ ...t })),
  approvals: APPROVALS.map((a) => ({ ...a, decision: null, comments: SEED_COMMENTS[a.id] || [], log: [] })),
  projects: PROJECTS.map((p) => ({ ...p })),
  events: CAL_EVENTS.map((e) => ({ ...e })),
  filters: { range: 'Last 30 days', client: 'All clients', project: 'All projects' },
})

export function DemoProvider({ children }) {
  const [state, setState] = useState(fresh)
  const patch = useCallback((fn) => setState((s) => ({ ...s, ...fn(s) })), [])

  const api = useMemo(() => ({
    ...state,
    setTaskStatus: (id, status) => patch((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)) })),
    decide: (id, decision, by = 'Abhi Nair') => patch((s) => ({ approvals: s.approvals.map((a) => (a.id === id ? { ...a, decision, log: decision ? [...a.log, { id: `l${a.log.length + 1}`, by, text: decision === 'Approved' ? 'approved this' : 'requested changes', when: stamp(), tone: decision === 'Approved' ? 'green' : 'orange' }] : a.log.slice(0, -1) } : a)) })),
    addComment: (id, text, by = 'Abhi Nair', role = 'Team') => patch((s) => ({ approvals: s.approvals.map((a) => (a.id === id ? { ...a, comments: [...a.comments, { id: `c${a.comments.length + 10}`, by, role, text, when: stamp() }] } : a)) })),
    addProject: (p) => patch((s) => ({ projects: [{ ...p, demo: true }, ...s.projects] })),
    saveEvent: (e) => patch((s) => ({ events: s.events.some((x) => x.id === e.id) ? s.events.map((x) => (x.id === e.id ? e : x)) : [...s.events, e] })),
    removeEvent: (id) => patch((s) => ({ events: s.events.filter((x) => x.id !== id) })),
    toggleEventDone: (id) => patch((s) => ({ events: s.events.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) })),
    setFilter: (key, value) => patch((s) => ({ filters: { ...s.filters, [key]: value } })),
    reset: () => setState(fresh()),
  }), [state, patch])

  return <DemoCtx.Provider value={api}>{children}</DemoCtx.Provider>
}

export const useDemo = () => useContext(DemoCtx)
