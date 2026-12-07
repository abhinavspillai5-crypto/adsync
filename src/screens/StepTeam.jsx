import { useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, ChipGroup, Field } from '../components/ui.jsx'
import { EMAIL_RE, MORE_TEAM_ROLES, TEAM_ROLES, initials } from '../data.js'

const TABS = [['email', 'Invite by email'], ['link', 'Share link'], ['import', 'Import']]

export default function StepTeam({ data, set, onBack, onNext, onStartOver, toast }) {
  const invites = data.team.invites
  const [tab, setTab] = useState('email')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [moreRoles, setMoreRoles] = useState(false)
  const [errors, setErrors] = useState({})
  const slug = (data.workspace.name || 'your-agency').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const link = `https://adsync.app/join/${slug}-7f3k`

  const setInvites = (list) => set({ team: { invites: list } })
  const add = () => {
    const e = {}
    const v = email.trim().toLowerCase()
    if (!EMAIL_RE.test(v)) e.email = 'Enter a valid email, like sam@brightside.com.'
    else if (invites.some((i) => i.email === v)) e.email = 'This teammate is already on the list.'
    else if (v === data.account.email.trim().toLowerCase()) e.email = 'That’s your own email.'
    if (!role) e.role = 'Choose a role for this teammate.'
    setErrors(e)
    if (Object.keys(e).length) return
    setInvites([...invites, { email: v, role }])
    setEmail(''); setRole('')
  }
  const send = () => {
    if (!invites.length) { setErrors({ email: 'Add at least one teammate, or skip for now.' }); return }
    onNext()
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast('Invite link copied') }
    catch { toast('Copy isn’t available here — select the link to copy it') }
  }
  const importFile = (file) => {
    if (!file) return
    file.text().then((txt) => {
      const found = [...new Set(txt.match(/[^\s,;"'<>]+@[^\s,;"'<>]+\.[a-z]{2,}/gi) || [])]
        .map((m) => m.toLowerCase()).filter((m) => !invites.some((i) => i.email === m))
      setInvites([...invites, ...found.map((m) => ({ email: m, role: 'Designer' }))])
      toast(found.length ? `Imported ${found.length} teammate${found.length > 1 ? 's' : ''} as Designer — change roles later` : 'No new email addresses found in that file')
      setTab('email')
    })
  }

  return (
    <OnboardingCard
      step={4} data={data} label="Invite Team" onStartOver={onStartOver}
      title="Build your dream team." sub="Bring your agency team together and start collaborating."
      panel={
        <>
          <div className="segmented" role="tablist" aria-label="How to invite">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>

          {tab === 'email' && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); add() }} style={{ marginTop: 14 }}>
              <Field pill compact label="Teammate email" type="email" placeholder="sam@brightside.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
              <ChipGroup
                pill label="Role" value={role} onChange={setRole} error={errors.role}
                options={moreRoles ? [...TEAM_ROLES, ...MORE_TEAM_ROLES] : TEAM_ROLES}
                extra={!moreRoles && (
                  <button type="button" className="chip chip--pill" aria-label="Show 3 more roles" onClick={() => setMoreRoles(true)}>+3 more</button>
                )}
              />
              <div className="add-row"><button type="submit" className="btn-soft">Add to list +</button></div>
            </form>
          )}

          {tab === 'link' && (
            <div style={{ marginTop: 24 }}>
              <div className="label label--bold">Invite link</div>
              <div className="copy-row">
                <input className="input input--pill" readOnly value={link} aria-label="Invite link" onFocus={(e) => e.target.select()} />
                <button type="button" className="btn-soft" onClick={copy}>Copy</button>
              </div>
              <p className="note-sm">Anyone with this link joins as a Designer. You can change roles in Team settings. Link expires in 7 days.</p>
            </div>
          )}

          {tab === 'import' && (
            <div style={{ marginTop: 24 }}>
              <label className="drop">
                <b>Drop a CSV or text file</b>
                We’ll pick out every email address in it.
                <input type="file" accept=".csv,.txt" className="sr-only" onChange={(e) => importFile(e.target.files[0])} />
              </label>
              <p className="note-sm">Imported teammates start as Designers. Review the list before sending.</p>
            </div>
          )}

          <div style={{ marginTop: tab === 'email' ? 0 : 24 }}>
            {invites.length ? (
              <ul className="invite-list" aria-label="Teammates to invite">
                {invites.map((i) => (
                  <li key={i.email}>
                    <span className="avatar" aria-hidden="true">{initials(i.email)}</span>
                    <span className="who"><b>{i.email}</b><span>{i.role}</span></span>
                    <button type="button" className="remove" aria-label={`Remove ${i.email}`} onClick={() => setInvites(invites.filter((x) => x.email !== i.email))}>×</button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty">
                <b>No teammates added yet</b>
                <span>Add a teammate above, or skip and invite them later.</span>
              </div>
            )}
          </div>
        </>
      }
      actions={
        <>
          <BackButton onClick={onBack} />
          <div className="actions__right">
            <button type="button" className="link-btn" onClick={() => { setInvites([]); onNext() }}>Skip for now</button>
            <button type="button" className="btn btn--primary" onClick={send}>
              Send invitations{invites.length ? ` (${invites.length})` : ''}
            </button>
          </div>
        </>
      }
    />
  )
}
