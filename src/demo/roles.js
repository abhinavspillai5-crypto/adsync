// Role-based access for the public demo. This is a *view switcher* so visitors can see what each role gets:
// it is not a login and protects nothing by itself. Real enforcement is server-side (Supabase row-level
// security in supabase/portal.sql: agencies own their rows, clients only read what they were invited to).
export const ROLES = {
  owner: { label: 'Owner', person: 'abhi', blurb: 'Everything, including billing and roles.' },
  manager: { label: 'Manager', person: 'kabir', blurb: 'Runs projects, people and client work. No workspace settings.' },
  designer: { label: 'Designer', person: 'meera', blurb: 'Works on tasks, projects, assets and calendar. Sees only their own hours.' },
  client: { label: 'Client', person: null, blurb: 'Read-only: approvals, reports and invoices for their own brand.' },
}
export const ROLE_KEYS = Object.keys(ROLES)
// The job role picked in onboarding decides which view the demo dashboard starts in. "Other" starts as Designer, the
// most limited internal view. The "View as" switch in the sidebar can still change it (it is a demo switch, not a login).
export const roleFromJob = (job) => ({
  'Agency Owner': 'owner',
  'Agency Operations Manager': 'manager',
  'Project Manager': 'manager',
  'Account Manager': 'manager',
  Designer: 'designer',
  Client: 'client',
  Other: 'designer',
}[job] || 'owner')
export const CLIENT_ROLE_CLIENT = 'monsoon' // the brand the demo "Client" role belongs to

const ALL = ['dashboard', 'send', 'clients', 'projects', 'strategy', 'tasks', 'content-calendar', 'approvals', 'publishing', 'advertising', 'analytics', 'reports', 'assets', 'team', 'invoices', 'settings', 'my-data', 'meetings', 'extras', 'today', 'pulse']
// Pages that only make sense for agencies that run advertising; hidden when the Advertising tools are switched off.
export const AD_PAGES = ['advertising', 'analytics', 'publishing']
export const AD_SERVICES = ['Social Media Advertising', 'Performance Marketing', 'Digital Campaign Management']
export const PAGE_ACCESS = {
  owner: ALL,
  manager: ALL.filter((p) => p !== 'settings' && p !== 'my-data'),
  designer: ['today', 'send', 'pulse', 'projects', 'tasks', 'content-calendar', 'approvals', 'publishing', 'assets', 'team'],
  client: ['approvals', 'reports', 'invoices', 'meetings', 'extras'],
}

// action → roles allowed
export const ACTIONS = {
  moveTask: ['owner', 'manager', 'designer'],
  quoteExtra: ['owner', 'manager'],
  seeProfit: ['owner', 'manager'],
  seePulse: ['owner', 'manager'],
  newTask: ['owner', 'manager'],
  setModules: ['owner'],
  logTime: ['owner', 'manager', 'designer'],
  logTimeForOthers: ['owner', 'manager'],
  viewAllHours: ['owner', 'manager'],
  decide: ['owner', 'manager', 'client'],
  editCover: ['owner', 'manager', 'designer'],
  newProject: ['owner', 'manager'],
  exportFinance: ['owner', 'manager'],
  sendToClient: ['owner', 'manager'],
  manageRoles: ['owner'],
  scheduleMeeting: ['owner', 'manager'],
  requestMeeting: ['client'],
}
export const ACTION_LABELS = {
  moveTask: 'Move tasks', newTask: 'Create and assign tasks', setModules: 'Switch advertising tools on or off', logTime: 'Log time', logTimeForOthers: 'Log time for others', viewAllHours: 'See everyone’s hours',
  decide: 'Approve / request changes', newProject: 'Create projects', editCover: 'Change cover pictures', exportFinance: 'Export invoices & reports',
  sendToClient: 'Send to client', manageRoles: 'Manage roles', scheduleMeeting: 'Schedule and confirm client meetings', requestMeeting: 'Request a meeting with the agency', quoteExtra: 'Quote extra work', seeProfit: 'See project profit', seePulse: 'See the team pulse summary',
}
export const canPage = (role, page) => PAGE_ACCESS[role]?.includes(page || 'dashboard') ?? false
export const canDo = (role, action) => ACTIONS[action]?.includes(role) ?? false
export const firstPage = (role) => PAGE_ACCESS[role]?.[0] || 'dashboard'

// ---- time tracking ----
export const WEEK = ['Mon', 'Tue', 'Wed'] // demo "today" is Wednesday 11 Nov 2026
export const CAPACITY = { abhi: 30, meera: 40, rohan: 40, sara: 40, kabir: 40, nina: 40, arjun: 32, leah: 40 } // hours per week
export const MAX_ENTRY_HOURS = 12
const e = (id, task, person, day, hours, note = '') => ({ id, task, person, day, hours, note })
export const SEED_TIME = [
  e('e1', 't1', 'meera', 'Mon', 6, 'Banner crops'), e('e2', 't1', 'meera', 'Tue', 5.5), e('e3', 't3', 'meera', 'Wed', 4),
  e('e4', 't8', 'meera', 'Mon', 2), e('e5', 't8', 'meera', 'Tue', 2.5), e('e6', 't3', 'meera', 'Wed', 3),
  e('e8', 't3', 'rohan', 'Mon', 5), e('e9', 't6', 'rohan', 'Tue', 6), e('e10', 't7', 'rohan', 'Wed', 5), e('e11', 't1', 'rohan', 'Mon', 2), e('e12', 't7', 'rohan', 'Tue', 3),
  e('e13', 't9', 'sara', 'Mon', 5), e('e14', 't3', 'sara', 'Tue', 4), e('e15', 't3', 'sara', 'Wed', 4), e('e16', 't1', 'sara', 'Tue', 3),
  e('e17', 't2', 'kabir', 'Mon', 4), e('e18', 't4', 'kabir', 'Tue', 4.5), e('e19', 't7', 'kabir', 'Wed', 4), e('e20', 't1', 'kabir', 'Mon', 3), e('e21', 't2', 'kabir', 'Wed', 2.5),
  e('e22', 't2', 'nina', 'Mon', 4), e('e23', 't11', 'nina', 'Tue', 4), e('e24', 't2', 'nina', 'Wed', 5),
  e('e25', 't10', 'arjun', 'Mon', 4), e('e26', 't4', 'arjun', 'Tue', 2), e('e27', 't8', 'arjun', 'Wed', 3),
  e('e33', 't5', 'abhi', 'Mon', 4), e('e28', 't5', 'abhi', 'Tue', 4), e('e29', 't5', 'abhi', 'Wed', 3.5),
  e('e30', 't5', 'leah', 'Mon', 6), e('e31', 't10', 'leah', 'Tue', 7), e('e32', 't5', 'leah', 'Wed', 8),
]
// Capacity so far this week (Mon–Wed of a 5-day week), so utilisation compares like with like.
export const capToDate = (id) => (CAPACITY[id] * WEEK.length) / 5
export const hoursOf = (entries, f) => entries.filter(f).reduce((s, x) => s + x.hours, 0)
export const fmtH = (h) => `${Number.isInteger(h) ? h : h.toFixed(2).replace(/0$/, '')}h`
export const utilOf = (logged, cap) => (cap ? Math.round((logged / cap) * 100) : 0)
