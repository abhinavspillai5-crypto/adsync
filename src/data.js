// Content, options and validation for the onboarding flow (release 1)

export const STEPS = [
  { id: 'account', label: 'Account' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'team', label: 'Invite Team' },
  { id: 'review', label: 'Review & Launch' },
]

export const JOB_ROLES = ['Agency Owner', 'Agency Operations Manager', 'Project Manager', 'Account Manager', 'Designer', 'Client', 'Other']
export const AGENCY_SIZES = ['100+ members', '31–99 members', '16–30 members', '6–15 members', '2–5 members', 'Just me'] // biggest first, solo last
export const SERVICES = [
  'Social Media Advertising', 'Performance Marketing', 'Brand Strategy', 'Creative Design',
  'Video Production', 'Content Marketing', 'Digital Campaign Management',
]
export const TEAM_ROLES = ['Administrator', 'Project Manager', 'Account Manager', 'Designer', 'Copywriter']
export const MORE_TEAM_ROLES = ['Team Lead', 'Video Editor', 'Social Media Manager']
// What a teammate can do. Presets imply an access level; a custom role picks one. Saved with the invite.
export const ACCESS = [
  ['Admin', 'Everything, including billing and roles'],
  ['Manager', 'Runs projects, people and client work'],
  ['Member', 'Works on tasks, projects and assets'],
]
export const CUSTOM_ACCESS = ['Manager', 'Member'] // a custom role cannot grant full admin
const PRESET_ACCESS = { Administrator: 'Admin', 'Project Manager': 'Manager', 'Account Manager': 'Manager', 'Team Lead': 'Manager' }
export const accessOf = (role) => PRESET_ACCESS[role] || 'Member'
export const validRoleName = (v) => /^[\p{L}\p{N}][\p{L}\p{N} &/+.'-]{1,39}$/u.test(v.trim())
export const ASSIGNMENT = ['Suggest by workload', 'Assign manually', 'Round-robin across the team']
export const DIGEST = ['Daily at 9:00', 'Weekly on Monday', 'Off']
export const DASH_VIEWS = ['Agency overview', 'My tasks', 'Approvals queue']

export const REGIONS = [
  { country: 'India', tz: 'Asia/Kolkata', cur: 'INR' },
  { country: 'United States', tz: 'America/New_York', cur: 'USD' },
  { country: 'United Kingdom', tz: 'Europe/London', cur: 'GBP' },
  { country: 'United Arab Emirates', tz: 'Asia/Dubai', cur: 'AED' },
  { country: 'Singapore', tz: 'Asia/Singapore', cur: 'SGD' },
  { country: 'Australia', tz: 'Australia/Sydney', cur: 'AUD' },
]
export const regionText = (r) => `${r.country} · ${r.tz} · ${r.cur}`

function detectRegion() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    const i = REGIONS.findIndex((r) => r.tz === tz)
    return { index: i >= 0 ? i : 0, detected: i >= 0 }
  } catch {
    return { index: 0, detected: false }
  }
}

export function initialData() {
  const r = detectRegion()
  return {
    account: { name: '', email: '', password: '', confirm: '', role: '', provider: null },
    workspace: { name: '', website: '', size: '', services: [], region: r.index, regionDetected: r.detected },
    prefs: {
      projectApproval: true, clientApproval: true, creativeReview: false, assignment: ASSIGNMENT[0],
      overdueAlerts: true, approvalReminders: true, digest: DIGEST[0],
      dashView: DASH_VIEWS[0], showWorkload: true,
    },
    team: { invites: [] },
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function passwordStrength(pw) {
  if (!pw) return { score: 0, label: '' }
  let s = 0
  if (pw.length >= 8) s++
  if (/\d/.test(pw)) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
  return { score: s, label: labels[s] }
}

export function validateAccount(a) {
  const e = {}
  if (!a.name.trim()) e.name = 'Enter your full name.'
  if (!a.email.trim()) e.email = 'Enter your work email.'
  else if (!EMAIL_RE.test(a.email.trim())) e.email = 'Enter a valid email, like name@agency.com.'
  // Accounts created with Google or Apple have no ADSYNC password.
  if (!a.provider) {
    if (a.password.length < 8 || !/\d/.test(a.password)) e.password = 'Use at least 8 characters, including a number.'
    if (!a.confirm) e.confirm = 'Repeat your password.'
    else if (a.confirm !== a.password) e.confirm = 'Passwords don’t match.'
  }
  if (!a.role) e.role = 'Choose the role closest to yours.'
  return e
}

export function validateWorkspace(w) {
  const e = {}
  if (!w.name.trim()) e.name = 'Name your agency workspace.'
  if (w.website.trim() && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(w.website.trim())) e.website = 'Enter a web address like www.youragency.com.'
  if (!w.size) e.size = 'Choose your agency size.'
  if (!w.services.length) e.services = 'Pick at least one service.'
  return e
}

export const initials = (s) => s.split(/[@.\s_-]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')
