import { useEffect, useRef, useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, Field, asset } from '../components/ui.jsx'
import { EMAIL_RE, initials, validRoleName } from '../data.js'
import { friendly } from '../lib/supabase.js'

// Step 3, the last one: the owner lists teammates and gives each one a role, or skips. Saving here creates the workspace.
// The role is a label the owner sets; every teammate has the same rights (supabase/team.sql). ADSYNC doesn't email
// invitations, so after saving the owner gets one message to send to everyone.
const ROLES = ['Designer', 'Copywriter', 'Video Editor', 'Social Media Manager', 'Project Manager', 'Account Manager']
const OTHER = 'Other…'
const MOST = 50 // the database takes no more in one save

function RoleSelect({ label, value, onChange, options }) {
  return (
    <div className="select-wrap">
      <select aria-label={label} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((r) => <option key={r}>{r}</option>)}
      </select>
      <img alt="" src={asset('icon-chevron-down')} width="18" height="18" />
    </div>
  )
}

export default function StepTeam({ data, set, onBack, onLaunch, onDone, onSignIn, onStartOver }) {
  const invites = data.team.invites
  const [email, setEmail] = useState('')
  const [role, setRole] = useState(ROLES[0])
  const [other, setOther] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null) // { text, signin? }
  const [sent, setSent] = useState(null) // people saved: show the message to send them
  const [copied, setCopied] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => { if (sent) document.getElementById('step-title')?.focus({ preventScroll: true }) }, [sent])

  const setInvites = (list) => set({ team: { invites: list } })
  // Puts what is typed on the list. Returns the new list, or null when something needs fixing.
  const add = () => {
    const e = {}
    const v = email.trim().toLowerCase()
    const r = role === OTHER ? other.trim().replace(/\s+/g, ' ') : role
    if (!EMAIL_RE.test(v)) e.email = 'Enter a full email address, like sam@brightside.com.'
    else if (invites.some((i) => i.email === v)) e.email = 'This teammate is already on the list.'
    else if (v === data.account.email.trim().toLowerCase()) e.email = 'That’s your own email.'
    else if (invites.length >= MOST) e.email = `You can add ${MOST} people here. Invite the rest from your workspace.`
    if (role === OTHER && !validRoleName(r)) e.other = 'Give the role a name of 2 to 40 letters or numbers.'
    setErrors(e)
    if (Object.keys(e).length) return null
    const list = [...invites, { email: v, role: r, access: 'Member' }]
    setInvites(list); setEmail(''); setRole(ROLES[0]); setOther('')
    return list
  }
  const blank = !invites.length && !email.trim()
  const finish = async () => {
    if (busy) return
    const list = email.trim() ? add() : invites // someone typed but not added yet still counts
    if (!list) return
    setBusy(true); setNote(null)
    try {
      await onLaunch(list)
      if (!alive.current) return
      if (list.length) setSent(list)
      else onDone()
    } catch (x) {
      if (alive.current) setNote({ text: x.action === 'signin' ? x.message : `Your workspace wasn’t saved. ${friendly(x).text}`, signin: x.action === 'signin' })
    } finally { if (alive.current) setBusy(false) }
  }

  if (sent) {
    const url = `${window.location.origin}${window.location.pathname}#client-portal/team`
    const one = sent.length === 1
    const text = `I’ve added you to ${data.workspace.name.trim()} on ADSYNC. Open ${url} and create your account with ${one ? `this email: ${sent[0].email}` : 'the email I invited:'}${one ? '' : `\n${sent.map((i) => `${i.email} (${i.role})`).join('\n')}`}`
    const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true) } catch { document.getElementById('team-msg')?.select() } }
    return (
      <OnboardingCard
        step={3} of={3} label="Your team" ink onStartOver={onStartOver}
        title={one ? 'Now tell your teammate.' : 'Now tell your team.'} sub="They’re on your team. ADSYNC doesn’t email them, so send this message yourself."
        panel={
          <div className="dense one-q team-q">
            <div className="field field--compact">
              <label className="label" htmlFor="team-msg">Message to send</label>
              <textarea id="team-msg" className="input team-msg" readOnly rows={7} value={text} onFocus={(e) => e.target.select()} />
            </div>
            <div className="team-send">
              <a className="btn-soft" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
              <button type="button" className="btn-soft" onClick={copy}>{copied ? 'Copied' : 'Copy message'}</button>
            </div>
          </div>
        }
        actions={<button type="button" className="btn btn--primary" onClick={onDone}>Open my workspace</button>}
      />
    )
  }

  return (
    <OnboardingCard
      step={3} of={3} label="Your team" ink onStartOver={onStartOver}
      title="Who works with you?" sub="Add your team and give each person a role. You can also do this later."
      panel={
        <div className="dense one-q team-q">
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (add()) document.querySelector('.team-q input[type=email]')?.focus() }}>
            <Field compact label="Teammate’s email" type="email" maxLength={254} autoComplete="off" placeholder="sam@brightside.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            <div className="field field--compact">
              <div className="label" aria-hidden="true">Role</div>
              <div className="team-role">
                <RoleSelect label="Role" value={role} onChange={(r) => { setRole(r); setErrors({}) }} options={[...ROLES, OTHER]} />
                <button type="submit" className="btn-soft">Add +</button>
              </div>
            </div>
            {role === OTHER && <Field compact label="Role name" maxLength={40} placeholder="e.g. Brand Strategist" value={other} onChange={(e) => setOther(e.target.value)} error={errors.other} />}
          </form>
          {invites.length > 0 && (
            <ul className="invite-list team-list" aria-label="Your team">
              {invites.map((i) => (
                <li key={i.email}>
                  <span className="avatar" aria-hidden="true">{initials(i.email)}</span>
                  <span className="who"><b>{i.email}</b></span>
                  <RoleSelect label={`Role for ${i.email}`} value={i.role} onChange={(r) => setInvites(invites.map((x) => (x.email === i.email ? { ...x, role: r } : x)))} options={ROLES.includes(i.role) ? ROLES : [i.role, ...ROLES]} />
                  <button type="button" className="remove" aria-label={`Remove ${i.email}`} onClick={() => setInvites(invites.filter((x) => x.email !== i.email))}>×</button>
                </li>
              ))}
            </ul>
          )}
          <p className="note-sm">Teammates see your clients and work on designs. They can’t see invoices or invite people.</p>
          {note && <div className="social__note social__note--error" role="alert"><span>{note.text}</span>{note.signin && <> <button type="button" className="link-btn" onClick={onSignIn}>Sign in</button></>}</div>}
        </div>
      }
      actions={<><BackButton onClick={onBack} /><button type="button" className="btn btn--primary" onClick={finish} disabled={busy} aria-busy={busy ? 'true' : undefined}>{busy ? 'Saving…' : blank ? 'Skip for now' : 'Save and continue'}</button></>}
    />
  )
}
