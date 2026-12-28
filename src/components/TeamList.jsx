import { useCallback, useEffect, useState } from 'react'
import { TEAM_ROLES, validRoleName } from '../data.js'
import { friendly, portal } from '../lib/supabase.js'

// The owner's team: change someone's role, or remove them. Used in Settings and in the portal's agency tools.
// Only the workspace owner can do either; the database checks it (supabase/team.sql).
const OTHER = 'Other…'
export const teamChanged = () => window.dispatchEvent(new Event('adsync:team')) // someone was invited: load again

export default function TeamList() {
  const [list, setList] = useState(null)
  const [edit, setEdit] = useState(null) // { email, pick, other }
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null) // { ok } or { err }
  const load = useCallback(() => portal.team().then(setList).catch((e) => setMsg({ err: friendly(e).text })), [])
  useEffect(() => {
    load()
    window.addEventListener('adsync:team', load)
    return () => window.removeEventListener('adsync:team', load)
  }, [load])

  const back = (email) => setTimeout(() => document.querySelector(`[data-role-of="${CSS.escape(email)}"]`)?.focus())
  const open = (m) => { setMsg(null); setEdit({ email: m.email, pick: TEAM_ROLES.includes(m.role) ? m.role : OTHER, other: TEAM_ROLES.includes(m.role) ? '' : m.role }) }
  const close = () => { back(edit.email); setEdit(null); setMsg(null) }
  const save = async (e) => {
    e.preventDefault()
    const role = edit.pick === OTHER ? edit.other.trim().replace(/\s+/g, ' ') : edit.pick
    if (edit.pick === OTHER && !validRoleName(role)) return setMsg({ err: 'Write a role of 2 to 40 letters or numbers.' })
    setBusy(true); setMsg(null)
    try {
      const saved = await portal.changeRole(edit.email, role)
      setList((l) => l.map((m) => (m.email === edit.email ? { ...m, role: saved } : m)))
      setMsg({ ok: `Saved. ${edit.email} is now ${saved}.` }); back(edit.email); setEdit(null)
    } catch (x) { setMsg({ err: `Not saved. ${friendly(x).text}` }) } finally { setBusy(false) }
  }
  const remove = async (m) => {
    if (!window.confirm(`Remove ${m.email}? They lose access to all your clients.`)) return
    setBusy(true); setMsg(null)
    try { await portal.removeTeammate(m.email); setMsg({ ok: `${m.email} was removed.` }); await load() } catch (x) { setMsg({ err: friendly(x).text }) } finally { setBusy(false) }
  }

  return (
    <div className="tl">
      {!list && !msg && <p className="tl-note" role="status">Loading your team…</p>}
      {!list && msg?.err && <button type="button" className="dp-inline" onClick={() => { setMsg(null); load() }}>Try again</button>}
      {list && !list.length && <p className="tl-note">No teammates yet.</p>}
      {list?.length > 0 && (
        <ul>
          {list.map((m) => (
            <li key={m.email}>
              <span className="tl-who"><b>{m.email}</b><small>{m.joined ? 'Joined' : 'Hasn’t joined yet'}</small></span>
              {edit?.email === m.email ? (
                <form onSubmit={save} onKeyDown={(e) => { if (e.key === 'Escape') close() }} noValidate>
                  <select aria-label={`Role for ${m.email}`} autoFocus value={edit.pick} disabled={busy} onChange={(e) => { setMsg(null); setEdit({ ...edit, pick: e.target.value }) }}>
                    {[...TEAM_ROLES, OTHER].map((r) => <option key={r}>{r}</option>)}
                  </select>
                  {edit.pick === OTHER && <input aria-label="Role name" maxLength={40} placeholder="e.g. Brand Strategist" value={edit.other} disabled={busy} onChange={(e) => { setMsg(null); setEdit({ ...edit, other: e.target.value }) }} />}
                  <button type="submit" className="dp-pill" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
                  <button type="button" className="dp-pill dp-pill--light" disabled={busy} onClick={close}>Cancel</button>
                </form>
              ) : (
                <>
                  <span className="tl-role">{m.role || 'Teammate'}</span>
                  <span className="tl-acts">
                    <button type="button" className="dp-inline" data-role-of={m.email} disabled={busy} aria-label={`Change role for ${m.email}`} onClick={() => open(m)}>Change role</button>
                    <button type="button" className="dp-inline tl-remove" disabled={busy} aria-label={`Remove ${m.email}`} onClick={() => remove(m)}>Remove</button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {msg?.err && <p className="tl-err" role="alert">{msg.err}</p>}
      <p className="tl-ok" role="status">{msg?.ok}</p>
    </div>
  )
}
