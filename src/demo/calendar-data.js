// Fictional calendar data for the public demo (November 2026). Times are minutes from
// midnight; "now" is fixed so the demo always shows the same day as the dashboard.
export const CAL_TODAY = '2026-11-11'
export const CAL_NOW = 11 * 60 + 37 // 11:37

export const CATEGORIES = [
  { id: 'meeting', label: 'Meetings' },
  { id: 'design', label: 'Design & approvals' },
  { id: 'campaign', label: 'Campaigns' },
  { id: 'deadline', label: 'Deadlines' },
  { id: 'internal', label: 'Internal' },
]
export const TAG = { meeting: 'Meeting', design: 'Design', campaign: 'Campaign', deadline: 'Deadline', internal: 'Internal' }

export const PEOPLE = [
  { id: 'AB', name: 'Abhi', status: 'Available', tone: 'ab' },
  { id: 'RK', name: 'Riya K', status: 'In meeting', tone: 'rk' },
  { id: 'SM', name: 'Sam M', status: 'Available', tone: 'sm' },
  { id: 'NP', name: 'Neha P', status: 'Available', tone: 'np' },
  { id: 'JT', name: 'Jay T', status: 'Out of office', tone: 'jt' },
  { id: 'LM', name: 'Leo M', status: 'Available', tone: 'lm' },
]
export const AVAILABILITY = ['AB', 'RK', 'SM']
export const CAL_CLIENTS = ['Internal', 'Monsoon Apparel', 'Lumen Skincare', 'Saffron Kitchen', 'Kite Finance', 'Northwind Travel']

const h = (hh, mm = 0) => hh * 60 + mm
let n = 0
const ev = (date, title, cat, start, end, client, project, people) => ({ id: `ev${++n}`, date: `2026-11-${String(date).padStart(2, '0')}`, title, cat, start, end, client, project, people, done: false })

export const CAL_EVENTS = [
  ev(2, 'Team Standup', 'meeting', h(9), h(9, 30), 'Internal', 'Agency ops', ['AB', 'RK', 'SM', 'NP']),
  ev(4, 'Design Review', 'design', h(10, 30), h(11, 15), 'Monsoon Apparel', 'Festive Teaser', ['RK', 'SM']),
  ev(5, 'Client Meeting', 'meeting', h(10), h(10, 45), 'Kite Finance', 'App Onboarding Ads', ['AB', 'LM']),
  ev(5, 'Creative Approval', 'design', h(15), h(15, 30), 'Saffron Kitchen', 'Menu Launch', ['SM', 'JT']),
  ev(9, 'Team Standup', 'meeting', h(9), h(9, 30), 'Internal', 'Agency ops', ['AB', 'RK', 'SM', 'NP']),
  ev(9, 'Client Meeting', 'meeting', h(11), h(12), 'Lumen Skincare', 'Glow Serum Influencers', ['AB', 'RK', 'LM']),
  ev(10, 'Design Review', 'design', h(10, 30), h(11, 15), 'Northwind Travel', 'Winter Getaways', ['RK', 'SM']),
  ev(10, 'Internal Team Meeting', 'internal', h(14), h(15), 'Internal', 'Q1 planning', ['AB', 'RK', 'SM', 'NP', 'JT']),
  ev(11, 'Client Meeting', 'meeting', h(9), h(9, 45), 'Lumen Skincare', 'Monsoon Launch', ['AB', 'RK', 'LM']),
  ev(11, 'Design Review', 'design', h(10, 30), h(11, 15), 'Monsoon Apparel', 'Monsoon hero banner', ['RK', 'SM']),
  ev(11, 'Team Standup', 'meeting', h(12), h(12, 35), 'Internal', 'Agency ops', ['AB', 'RK', 'SM', 'NP']),
  ev(11, 'Creative Approval', 'design', h(13), h(13, 30), 'Saffron Kitchen', 'Brand Pattern Kit', ['SM', 'JT']),
  ev(11, 'Campaign Launch', 'campaign', h(14), h(14, 45), 'Monsoon Apparel', 'Monsoon Launch · Instagram', ['AB', 'NP', 'JT']),
  ev(12, 'Project Deadline', 'deadline', h(17), h(17, 30), 'Monsoon Apparel', 'Festive Teaser', ['AB', 'SM']),
  ev(12, 'Team Standup', 'meeting', h(9), h(9, 30), 'Internal', 'Agency ops', ['AB', 'RK', 'SM', 'NP']),
  ev(13, 'Campaign Launch', 'campaign', h(11), h(12, 30), 'Kite Finance', 'Kite Search Push', ['AB', 'LM']),
  ev(13, 'Creative Approval', 'design', h(15), h(15, 45), 'Lumen Skincare', 'Glow Serum Influencers', ['RK', 'SM']),
  ev(16, 'Team Standup', 'meeting', h(9), h(9, 30), 'Internal', 'Agency ops', ['AB', 'RK', 'SM', 'NP']),
  ev(18, 'Internal Team Meeting', 'internal', h(11), h(12), 'Internal', 'Hiring sync', ['AB', 'RK']),
  ev(18, 'Creative Approval', 'design', h(15), h(15, 30), 'Northwind Travel', 'Winter Getaways', ['SM', 'JT']),
  ev(19, 'Company Launch', 'campaign', h(10), h(11), 'Brewhaus Coffee', 'Brand launch', ['AB', 'RK', 'SM', 'NP', 'JT', 'LM']),
  ev(20, 'Project Deadline', 'deadline', h(17), h(17, 30), 'Lumen Skincare', 'Q4 report', ['AB', 'RK']),
  ev(23, 'Team Standup', 'meeting', h(9), h(9, 30), 'Internal', 'Agency ops', ['AB', 'RK', 'SM', 'NP']),
  ev(25, 'Client Meeting', 'meeting', h(10), h(11), 'Saffron Kitchen', 'Menu Launch', ['AB', 'LM']),
  ev(27, 'Campaign Launch', 'campaign', h(10), h(11), 'Northwind Travel', 'Winter Getaways', ['AB', 'NP']),
  ev(27, 'Design Review', 'design', h(14), h(14, 45), 'Monsoon Apparel', 'Festive Teaser', ['RK', 'SM']),
  ev(30, 'Project Deadline', 'deadline', h(17), h(17, 30), 'Kite Finance', 'App Onboarding Ads', ['AB', 'LM']),
]

// ---------- date helpers (local dates, no time zones involved) ----------
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (s, k) => { const d = parse(s); d.setDate(d.getDate() + k); return iso(d) }
export const weekStart = (s) => addDays(s, -parse(s).getDay())
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MON3 = MONTHS.map((m) => m.slice(0, 3))
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const DAY3 = DAYS.map((d) => d.slice(0, 3))
export const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
export const hm12 = (m) => { const H = Math.floor(m / 60); return `${((H + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')}` }
export const ampm = (m) => (m >= 720 ? 'PM' : 'AM')
export const hourLabel = (H) => `${((H + 11) % 12) + 1} ${H >= 12 ? 'PM' : 'AM'}`
