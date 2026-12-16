// Client health score (demo). Starts at 100 and loses points for things that are visibly going wrong.
// Every point is explained, and each reason says whose side it sits on (ours or the client's), so the score is a
// conversation starter, never a black box. Pure function: it only reads what the app already holds.
export const BANDS = [
  { min: 75, key: 'Healthy', tone: 'green', color: '#158961' },
  { min: 50, key: 'Watch', tone: 'orange', color: '#e08a1e' },
  { min: 0, key: 'At risk', tone: 'red', color: '#d8453b' },
]
export const bandOf = (score) => BANDS.find((b) => score >= b.min)
const cap = (n, max) => Math.min(n, max)

// ctx: { tasks, approvals, projects, invoices, extras } already limited to nothing; we filter by client here.
export function clientHealth(clientId, { tasks, approvals, projects, invoices, extras }) {
  const ps = projects.filter((p) => p.client === clientId)
  const ids = new Set(ps.map((p) => p.id))
  const mine = tasks.filter((t) => ids.has(t.project) && t.status !== 'Done')
  const reasons = []
  const add = (points, side, text, fix) => points > 0 && reasons.push({ points, side, text, fix })

  const lateUs = mine.filter((t) => !t.client && t.dueKey < 0)
  add(cap(lateUs.length * 6, 24), 'us', `${lateUs.length} of our task${lateUs.length === 1 ? ' is' : 's are'} past the date`, 'Clear or re-date the late tasks and tell the client.')
  const lateThem = mine.filter((t) => t.client && t.dueKey < 0)
  const slip = lateThem.reduce((n, t) => n + -t.dueKey, 0)
  add(cap(lateThem.length * 5 + slip, 18), 'them', `Waiting ${slip} day${slip === 1 ? '' : 's'} on the client for ${lateThem.length} reply${lateThem.length === 1 ? '' : 's'}`, 'Send a reminder or call them. Dates move for every day they are late.')
  const review = approvals.filter((a) => a.client === clientId && a.stage === 'Client review' && !a.decision)
  add(cap(review.length * 4, 12), 'them', `${review.length} item${review.length === 1 ? '' : 's'} waiting for the client to approve`, 'Ask for a decision on the oldest item first.')
  const risky = ps.filter((p) => p.status === 'At risk')
  add(cap(risky.length * 12, 24), 'us', `${risky.map((p) => p.name).join(', ')} marked at risk`, 'Book a short call and agree a recovery plan.')
  const over = ps.filter((p) => p.status !== 'Completed' && p.budget && p.spent / p.budget - p.progress / 100 > 0.25)
  add(cap(over.length * 6, 12), 'us', `${over.length} project${over.length === 1 ? ' has' : 's have'} spent far more than the work done`, 'Check the budget and quote anything extra before going on.')
  const inv = invoices.filter((i) => i.client === clientId)
  add(inv.some((i) => i.status === 'Overdue') ? 20 : 0, 'them', 'An invoice is overdue', 'Chase the payment before more work starts.')
  add(inv.some((i) => i.status === 'Due') && !inv.some((i) => i.status === 'Overdue') ? 3 : 0, 'them', 'An invoice is due soon', 'Send a gentle payment reminder.')
  const x = extras.filter((e) => e.client === clientId)
  add(x.some((e) => e.status === 'Quoted') ? 3 : 0, 'them', 'An extra-work quote is unanswered', 'Follow up on the quote so work is not started unpaid.')
  add(cap(x.filter((e) => e.status === 'Declined').length * 4, 8), 'them', 'The client declined an extra-work quote', 'Ask what would make the scope feel right.')

  reasons.sort((a, b) => b.points - a.points)
  const lost = reasons.reduce((n, r) => n + r.points, 0)
  const score = Math.max(0, Math.min(100, 100 - lost))
  const us = reasons.filter((r) => r.side === 'us').reduce((n, r) => n + r.points, 0)
  const them = lost - us
  return { score, band: bandOf(score), reasons, us, them, next: reasons[0]?.fix || 'Nothing needs doing. Keep the rhythm going.' }
}

// Real rows (Supabase) -> the shapes clientHealth reads. The real tables have no spend or progress, so the budget
// reason simply never fires there. Tasks need a date to count as late; invoices use their stored status.
export function healthInputFromRows(rows, extraRows = []) {
  const today = new Date().toISOString().slice(0, 10)
  const dueKey = (d) => (d ? Math.round((Date.parse(d) - Date.parse(today)) / 86400000) : 9999)
  return {
    projects: rows.projects.map((p) => ({ id: p.id, client: p.client_id, status: p.status, name: p.name, budget: 0, spent: 0, progress: 0 })),
    tasks: rows.tasks.map((t) => ({ id: t.id, project: t.project_id, status: t.status, client: Boolean(t.client_step), dueKey: dueKey(t.due_on) })),
    approvals: rows.approvals.map((a) => ({ client: a.client_id, stage: a.stage, decision: a.decision })),
    invoices: rows.invoices.map((i) => ({ client: i.client_id, status: i.status })),
    extras: extraRows.map((e) => ({ client: e.client_id, status: e.status })),
  }
}
