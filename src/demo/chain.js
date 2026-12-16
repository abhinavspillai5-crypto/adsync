import { CLIENTS, PROJECTS, TEAM } from './data.js'

// Task chains (demo). A task may carry `after: <task id>`: it can't start until that task is Done.
// Everything here is derived from the task list, so there is nothing extra to keep in sync.
export const byId = (tasks, id) => tasks.find((t) => t.id === id)
export const owner = (t) => TEAM.find((m) => m.id === t?.people?.[0])
// A task can be the CLIENT's turn (t.client): feedback or sign-off we are waiting on. It sits in the chain like a person.
export const clientOf = (t) => CLIENTS.find((c) => c.id === PROJECTS.find((p) => p.id === t?.project)?.client)
export const firstName = (t) => (t?.client ? t.assignee || clientOf(t)?.name || 'The client' : t?.assignee ? t.assignee.trim().split(' ')[0] : owner(t)?.name.split(' ')[0]) || 'someone'
// Turns a real portal_tasks row into the shape the helpers above use.
export const fromRow = (r, today, clientName = '') => ({ id: r.id, title: r.title, status: r.status, after: r.after_id, client: Boolean(r.client_step), assignee: r.client_step ? clientName : r.assignee, reminders: [], relay: r.relay, project: r.project_id, people: [],
  dueKey: r.due_on ? Math.round((Date.parse(r.due_on) - Date.parse(today)) / 86400000) : 9999, due: r.due_on || 'no date' })

// The unfinished task this one is waiting on, or null.
export const blocker = (tasks, t) => {
  const p = t.after && byId(tasks, t.after)
  return p && p.status !== 'Done' ? p : null
}
// Unfinished tasks further down the chain that wait on `t`, directly or through others.
export const waiters = (tasks, t) => {
  const out = []
  const walk = (id) => tasks.filter((x) => x.after === id && x.status !== 'Done').forEach((x) => { out.push(x); walk(x.id) })
  walk(t.id)
  return out
}
// The root of a waiting task's chain: the earliest unfinished task holding everyone up.
export const rootBlocker = (tasks, t) => {
  let cur = blocker(tasks, t)
  while (cur && blocker(tasks, cur)) cur = blocker(tasks, cur)
  return cur
}
const late = (t) => t.dueKey < 0 && t.status !== 'Done'
// Unfinished tasks that hold others up, worst (most people waiting) first. `late` marks the ones past their date.
export const holdUps = (tasks) => tasks
  .filter((t) => t.status !== 'Done' && !blocker(tasks, t))
  .map((t) => ({ task: t, waiting: waiters(tasks, t), late: late(t) }))
  .filter((h) => h.waiting.length)
  .sort((a, b) => Number(b.late) - Number(a.late) || b.waiting.length - a.waiting.length)
// A waiting task is "at risk" when what it waits on is already late.
export const atRisk = (tasks, t) => { const r = rootBlocker(tasks, t); return Boolean(r && late(r)) }
// Tasks that just became free because `done` was finished.
export const unlockedBy = (tasks, done) => tasks.filter((t) => t.after === done.id && t.status !== 'Done')
export const lateDays = (t) => Math.max(0, -t.dueKey)

// Days a late client step pushes everything after it, and a date string like 'Mon, 16 Nov 2026' moved by that many days.
export const slipDays = (t) => (t.client && t.status !== 'Done' ? lateDays(t) : 0)
export const shiftDue = (due, n) => {
  const d = new Date(String(due).replace(/^\w+, /, '') + ' UTC')
  if (Number.isNaN(d.getTime())) return due
  d.setUTCDate(d.getUTCDate() + n)
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/^(\w+) /, '$1, ')
}
// Reminder wording gets firmer each time; only the text is kept in the demo, nothing is sent.
export const REMINDER_TONE = ['Friendly nudge', 'Follow-up', 'Firm reminder: the launch date is at risk', 'Urgent: we cannot continue without your reply']
