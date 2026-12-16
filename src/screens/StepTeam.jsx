import { useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, ChipGroup, Field } from '../components/ui.jsx'
import { ACCESS, CUSTOM_ACCESS, EMAIL_RE, MORE_TEAM_ROLES, TEAM_ROLES, accessOf, initials, validRoleName } from '../data.js'

const CUSTOM = 'Custom role'
const ALL_ROLES = [...TEAM_ROLES, ...MORE_TEAM_ROLES]
const accessNote = (a) => ACCESS.find(([k]) => k === a)?.[1] || ''

// Name + access level for a role that is not on the list. A custom role can be Manager or Member, never full Admin.
function CustomRole({ name, setName, access, setAccess, error }) {
  return (
    <div className="custom-role">
      <Field pill compact label="Role name" placeholder="e.g. Brand Strategist" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} error={error} />
      <ChipGroup pill label="What can they do?" value={access} onChange={setAccess} options={CUSTOM_ACCESS} />
      <p className="note-sm">{accessNote(access)}.</p>
    </div>
  )
}

const TABS = [['email', 'Invite by email'], ['link', 'Share link'], ['import', 'Import']]

export default function StepTeam({ data, set, onBack, onNext, onStartOver, toast }) {
  const invites = data.team.invites
  const [tab, setTab] = useState('email')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [moreRoles, setMoreRoles] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customAccess, setCustomAccess] = useState('Member')
  const [editing, setEditing] = useState('') // email of the teammate whose role is being changed
  const [draft, setDraft] = useState({ role: '', name: '', access: 'Member' })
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
    if (role === CUSTOM && !validRoleName(customName)) e.custom = 'Give the role a name of 2 to 40 letters or numbers.'
    setErrors(e)
    if (Object.keys(e).length) return
    setInvites([...invites, role === CUSTOM ? { email: v, role: customName.trim().replace(/\s+/g, ' '), access: customAccess, custom: true } : { email: v, role, access: accessOf(role) }])
    setEmail(''); setRole(''); setCustomName(''); setCustomAccess('Member')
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
      setInvites([...invites, ...found.map((m) => ({ email: m, role: 'Designer', access: 'Member' }))])
      toast(found.length ? `Imported ${found.length} teammate${found.length > 1 ? 's' : ''} as Designer — change roles later` : 'No new email addresses found in that file')
      setTab('email')
    })
  }

  return (
    <OnboardingCard
      step={4} label="Invite Team" onStartOver={onStartOver}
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
                options={moreRoles ? [...ALL_ROLES, CUSTOM] : [...TEAM_ROLES, ...(role === CUSTOM ? [CUSTOM] : [])]}
                extra={<>
                  {!moreRoles && <button type="button" className="chip chip--pill" aria-label="Show 3 more roles" onClick={() => setMoreRoles(true)}>+3 more</button>}
                  {!moreRoles && role !== CUSTOM && <button type="button" className="chip chip--pill" onClick={() => setRole(CUSTOM)}>Custom role +</button>}
                </>}
              />
              {role === CUSTOM && <CustomRole name={customName} setName={setCustomName} access={customAccess} setAccess={setCustomAccess} error={errors.custom} />}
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
                    <span className="who"><b>{i.email}</b><span>{i.role} · {i.access || accessOf(i.role)}</span></span>
                    <button type="button" className="link-btn" aria-expanded={editing === i.email} onClick={() => { setEditing(editing === i.email ? '' : i.email); setDraft(ALL_ROLES.includes(i.role) ? { role: i.role, name: '', access: 'Member' } : { role: CUSTOM, name: i.role, access: i.access || 'Member' }) }}>Change role</button>
                    <button type="button" className="remove" aria-label={`Remove ${i.email}`} onClick={() => setInvites(invites.filter((x) => x.email !== i.email))}>×</button>
                    {editing === i.email && (
                      <div className="role-edit">
                        <ChipGroup pill label="Role" value={draft.role} onChange={(r) => setDraft({ ...draft, role: r })} options={[...ALL_ROLES, CUSTOM]} />
                        {draft.role === CUSTOM && <CustomRole name={draft.name} setName={(n) => setDraft({ ...draft, name: n })} access={draft.access} setAccess={(a) => setDraft({ ...draft, access: a })} error={errors.edit} />}
                        <div className="add-row">
                          <button type="button" className="btn-soft" onClick={() => {
                            if (draft.role === CUSTOM && !validRoleName(draft.name)) { setErrors({ edit: 'Give the role a name of 2 to 40 letters or numbers.' }); return }
                            if (!draft.role) { setErrors({ edit: 'Choose a role.' }); return }
                            setErrors({})
                            setInvites(invites.map((x) => (x.email === i.email ? (draft.role === CUSTOM ? { ...x, role: draft.name.trim().replace(/\s+/g, ' '), access: draft.access, custom: true } : { email: x.email, role: draft.role, access: accessOf(draft.role) }) : x)))
                            setEditing('')
                          }}>Save role</button>
                        </div>
                      </div>
                    )}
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
