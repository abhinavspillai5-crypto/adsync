import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { APPROVALS, CLIENTS, PROJECTS, TASKS, TEAM } from './data.js'
import { cleanLook } from '../components/BrandArt.jsx'
import { CAL_EVENTS } from './calendar-data.js'
import { MAX_ENTRY_HOURS, SEED_TIME, WEEK, canDo, canPage, ROLES } from './roles.js'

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
  time: SEED_TIME.map((x) => ({ ...x })),
  role: 'owner',
  modules: { ads: true }, // which optional parts of the app are shown (advertising pages)
  brandLooks: {}, // custom brand looks by client id (in memory only)
  covers: {}, // user-chosen cover pictures by asset / campaign id (in memory only)
  last: null, // the most recently changed task, so the board can highlight it (change blindness)
  filters: { range: 'Last 30 days', client: 'All clients', project: 'All projects' },
})

export function DemoProvider({ children, initialRole }) {
  const [state, setState] = useState(() => ({ ...fresh(), ...(ROLES[initialRole] ? { role: initialRole } : {}) }))
  const patch = useCallback((fn) => setState((s) => ({ ...s, ...fn(s) })), [])

  const api = useMemo(() => ({
    ...state,
    // A task that still waits on an unfinished task can't be started or finished, and a task handed over person by
    // person can't be marked Done until everyone has finished their step (demo rule, also checked by the UI).
    setTaskStatus: (id, status) => patch((s) => {
      const t = s.tasks.find((x) => x.id === id)
      if (!t) return {}
      if (t.after && status !== 'To do' && s.tasks.find((x) => x.id === t.after)?.status !== 'Done') return {}
      if (t.relay && status === 'Done' && (t.doneBy || []).length < t.people.length) return {}
      // Moving a finished hand-over task back re-opens the last person's step.
      const doneBy = t.relay && t.status === 'Done' && status !== 'Done' ? (t.doneBy || []).slice(0, -1) : t.doneBy
      return { last: { id, n: (s.last?.n || 0) + 1 }, tasks: s.tasks.map((x) => (x.id === id ? { ...x, status, doneBy } : x)) }
    }),
    // Task detail: the description, the one-by-one hand-over switch, finishing a step, and the update notes.
    editTask: (id, f) => {
      if (!canDo(state.role, 'moveTask')) return false
      const desc = String(f.desc ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, 1000)
      // `people` replaces the task's team (in work order): only known team members, no repeats, at most 200.
      const people = Array.isArray(f.people) ? [...new Set(f.people)].filter((pid) => TEAM.some((m) => m.id === pid)).slice(0, 200) : null
      patch((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, desc, ...(people ? { people, doneBy: (t.doneBy || []).filter((pid) => people.includes(pid)), relay: people.length > 1 ? (t.people.length < 2 && typeof f.relay !== 'boolean' ? true : t.relay) : false } : {}), ...(typeof f.relay === 'boolean' && t.people.length > 1 ? { relay: f.relay, doneBy: f.relay ? (t.doneBy || []) : [] } : {}) } : t)) }))
      return true
    },
    finishStep: (id, personId) => {
      if (!canDo(state.role, 'moveTask')) return false
      patch((s) => ({ last: { id, n: (s.last?.n || 0) + 1 }, tasks: s.tasks.map((t) => {
        if (t.id !== id || !t.relay) return t
        const cur = t.people.find((p) => !(t.doneBy || []).includes(p))
        if (cur !== personId) return t // only the person whose turn it is
        const doneBy = [...(t.doneBy || []), cur]
        return { ...t, doneBy, status: doneBy.length === t.people.length ? 'Done' : t.status === 'To do' ? 'In progress' : t.status }
      }) }))
      return true
    },
    // Client-step tasks: log a reminder. Wording gets firmer each time (chain.js). Demo only: nothing is sent anywhere.
    sendReminder: (id) => {
      if (!canDo(state.role, 'moveTask')) return false
      patch((s) => ({ tasks: s.tasks.map((t) => (t.id === id && t.client && t.status !== 'Done' && (t.reminders || []).length < 5 ? { ...t, reminders: [...(t.reminders || []), { n: (t.reminders || []).length + 1, day: '11 Nov' }] } : t)) }))
      return true
    },
    // Work can go back as well as forward. Send back: the previous person's step is re-opened with a reason.
    // Pass on: the person up now hands their step to a teammate who is not already on the task.
    sendBack: (id, text = '') => {
      if (!canDo(state.role, 'moveTask')) return false
      patch((s) => ({ last: { id, n: (s.last?.n || 0) + 1 }, tasks: s.tasks.map((t) => {
        if (t.id !== id || !t.relay || !(t.doneBy || []).length) return t
        const back = t.doneBy[t.doneBy.length - 1]
        const from = t.people.find((p) => !t.doneBy.includes(p))
        const v = String(text).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 300)
        return { ...t, doneBy: t.doneBy.slice(0, -1), status: t.status === 'Done' ? 'In progress' : t.status, notes: [...(t.notes || []), { by: from || 'abhi', text: `Sent back to ${TEAM.find((m) => m.id === back)?.name.split(' ')[0] || 'the previous person'}${v ? `: ${v}` : ''}` }] }
      }) }))
      return true
    },
    passStep: (id, toId, text = '') => {
      if (!canDo(state.role, 'moveTask') || !TEAM.some((m) => m.id === toId)) return false
      patch((s) => ({ last: { id, n: (s.last?.n || 0) + 1 }, tasks: s.tasks.map((t) => {
        if (t.id !== id || !t.relay || t.people.includes(toId)) return t
        const from = t.people.find((p) => !(t.doneBy || []).includes(p))
        if (!from) return t
        const v = String(text).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 300)
        return { ...t, people: t.people.map((p) => (p === from ? toId : p)), notes: [...(t.notes || []), { by: from, text: `Passed to ${TEAM.find((m) => m.id === toId)?.name.split(' ')[0]}${v ? `: ${v}` : ''}` }] }
      }) }))
      return true
    },
    addTaskNote: (id, text, by = 'abhi') => {
      const v = String(text || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 300)
      if (!v || !canDo(state.role, 'moveTask')) return false
      patch((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, notes: [...(t.notes || []), { by, text: v }] } : t)) }))
      return true
    },
    // Demo only, in memory. Refused unless the role may create tasks; the form validates too.
    addTask: (t) => {
      const title = String(t?.title || '').trim()
      if (!canDo(state.role, 'newTask') || !title || title.length > 160 || !state.projects.some((p) => p.id === t.project)) return false
      const people = (t.people || []).filter((id) => TEAM.some((m) => m.id === id))
      patch((s) => ({ last: { id: `t-new-${s.tasks.length + 1}`, n: (s.last?.n || 0) + 1 }, tasks: [{ id: `t-new-${s.tasks.length + 1}`, title, project: t.project, due: t.due || 'No due date', dueKey: t.dueKey ?? 9, priority: ['High', 'Medium', 'Low'].includes(t.priority) ? t.priority : 'Medium', status: 'To do', people, relay: people.length > 1, doneBy: [], notes: [], desc: '', demo: true }, ...s.tasks] }))
      return true
    },
    decide: (id, decision, by = 'Abhi Nair') => patch((s) => {
      const a0 = s.approvals.find((a) => a.id === id)
      // A project's final sign-off also moves the project: approved -> Completed, changes requested -> back to Active.
      const projects = a0?.finalFor ? s.projects.map((p) => (p.id === a0.finalFor ? { ...p, status: decision === 'Approved' ? 'Completed' : decision ? 'Active' : 'Ready for sign-off', progress: decision === 'Approved' ? 100 : p.progress } : p)) : s.projects
      return { projects, approvals: s.approvals.map((a) => (a.id === id ? { ...a, decision, log: decision ? [...a.log, { id: `l${a.log.length + 1}`, by, text: decision === 'Approved' ? 'approved this' : 'requested changes', when: stamp(), tone: decision === 'Approved' ? 'green' : 'orange' }] : a.log.slice(0, -1) } : a)) }
    }),
    // Send a finished project to its client for final sign-off. Creates the approval the client will see.
    requestSignOff: (pid) => {
      const p = state.projects.find((x) => x.id === pid)
      if (!p || !canDo(state.role, 'newProject') || p.status === 'Completed' || p.status === 'Ready for sign-off') return false
      patch((s) => ({
        projects: s.projects.map((x) => (x.id === pid ? { ...x, status: 'Ready for sign-off' } : x)),
        approvals: [{ id: `a-final-${pid}`, title: `Final delivery: ${p.name}`, kind: 'Project sign-off', version: 'Final', project: pid, client: p.client, requested: 'Today', from: ROLES[s.role]?.person || 'abhi', stage: 'Client review', note: 'Everything for this project is delivered. Please confirm you are happy to close it.', decision: null, comments: [], log: [], finalFor: pid }, ...s.approvals.filter((a) => a.id !== `a-final-${pid}`)],
      }))
      return true
    },
    addComment: (id, text, by = 'Abhi Nair', role = 'Team') => patch((s) => ({ approvals: s.approvals.map((a) => (a.id === id ? { ...a, comments: [...a.comments, { id: `c${a.comments.length + 10}`, by, role, text, when: stamp() }] } : a)) })),
    addProject: (p) => patch((s) => ({ projects: [{ ...p, demo: true }, ...s.projects] })),
    saveEvent: (e) => patch((s) => ({ events: s.events.some((x) => x.id === e.id) ? s.events.map((x) => (x.id === e.id ? e : x)) : [...s.events, e] })),
    removeEvent: (id) => patch((s) => ({ events: s.events.filter((x) => x.id !== id) })),
    toggleEventDone: (id) => patch((s) => ({ events: s.events.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) })),
    // Demo only. Validated against the allowed colours / patterns / marks, and only for roles that may change visuals.
    setAds: (on) => patch((s) => (canDo(s.role, 'setModules') ? { modules: { ...s.modules, ads: Boolean(on) } } : {})),
    seedAds: (on) => patch((s) => ({ modules: { ...s.modules, ads: Boolean(on) } })), // once, from the services chosen in onboarding
    setBrandLook: (id, look) => { const l = cleanLook(look); if (!l || !canDo(state.role, 'editCover') || !CLIENTS.some((c) => c.id === id)) return false; patch((s) => ({ brandLooks: { ...s.brandLooks, [id]: l } })); return true },
    clearBrandLook: (id) => patch((s) => { if (!canDo(s.role, 'editCover')) return {}; const { [id]: _, ...rest } = s.brandLooks; return { brandLooks: rest } }),
    setCover: (id, url) => patch((s) => (canDo(s.role, 'editCover') && typeof url === 'string' && url.startsWith('data:image/') ? { covers: { ...s.covers, [id]: url } } : {})),
    clearCover: (id) => patch((s) => { if (!canDo(s.role, 'editCover')) return {}; const { [id]: _, ...rest } = s.covers; return { covers: rest } }),
    setRole: (role) => patch(() => (ROLES[role] ? { role } : {})),
    // Hours are validated here as well as in the form; a role that may not log time (or log for someone else) is refused.
    logTime: (taskId, person, hours, day, note = '') => {
      const h = Number(hours)
      if (!Number.isFinite(h) || h <= 0 || h > MAX_ENTRY_HOURS || !WEEK.includes(day)) return false
      const me = ROLES[state.role]?.person
      if (!canDo(state.role, 'logTime') || (person !== me && !canDo(state.role, 'logTimeForOthers'))) return false
      patch((s) => ({ time: [...s.time, { id: `e${s.time.length + 100}`, task: taskId, person, hours: Math.round(h * 4) / 4, day, note: note.slice(0, 80) }] }))
      return true
    },
    removeTime: (id) => patch((s) => ({ time: s.time.filter((x) => x.id !== id) })),
    can: (action) => canDo(state.role, action),
    canPage: (page) => canPage(state.role, page),
    setFilter: (key, value) => patch((s) => ({ filters: { ...s.filters, [key]: value } })),
    reset: () => setState({ ...fresh(), ...(ROLES[initialRole] ? { role: initialRole } : {}) }),
  }), [state, patch])

  return <DemoCtx.Provider value={api}>{children}</DemoCtx.Provider>
}

export const useDemo = () => useContext(DemoCtx)
