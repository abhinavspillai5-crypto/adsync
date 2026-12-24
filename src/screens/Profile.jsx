import { useEffect, useRef, useState } from 'react'
import { friendly, getSession, isSupabaseConfigured, loadProfile, onAuthChange, savePhoto, saveProfile, signOut } from '../lib/supabase.js'
import { toProfilePhoto } from '../lib/photo.js'
import { JOB_ROLES } from '../data.js'

// Your profile: #profile. One page for everyone who can sign in: agency owners, their teammates and clients.
// Name and job title are the person's own row in public.profiles. What they can do in ADSYNC is read from the
// database (who owns the workspace, who was invited) and can't be changed here.
export const initials = (name, email = '') => {
  const w = (name.trim() || email.split('@')[0]).split(/[\s._-]+/).filter(Boolean)
  return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase() || '?'
}

// The photo, or the initials when there is none. Blank until the name has loaded.
export const Face = ({ name, email, photo }) => (photo ? <img src={photo} alt="" /> : name || email ? initials(name, email) : '')

function accessRows(p) {
  return [
    ...(p.workspace ? [{ key: 'owner', role: 'Owner', where: p.workspace, can: 'You see every client, invite people, and look after quotes and invoices.' }] : []),
    ...p.teams.map((t) => ({ key: t.workspace_id, role: t.role || 'Teammate', where: 'Agency team', can: 'You see the agency’s clients, upload designs and reply to feedback. Your agency sets this role.' })),
    ...p.clients.map((c) => ({ key: c.id, role: 'Client', where: c.name, can: 'You see only your own work, and you approve it or ask for changes.' })),
  ]
}

export default function Profile({ onSaved, onSignedOut }) {
  const [session, setSession] = useState(undefined)
  const [p, setP] = useState(null)
  const [name, setName] = useState('')
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [saved, setSaved] = useState(false)
  const picker = useRef(null)

  useEffect(() => {
    document.title = 'ADSYNC · Your profile'
    if (!isSupabaseConfigured) { setSession(null); return undefined }
    getSession().then(setSession).catch(() => setSession(null))
    return onAuthChange((ev, s) => setSession(s || null))
  }, [])
  const uid = session?.user?.id
  const load = () => { setErr(''); return loadProfile().then((x) => { setP(x); setName(x.name); setTitle(x.title) }).catch((e) => setErr(friendly(e).text)) }
  useEffect(() => { setP(null); if (uid) load() }, [uid]) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setErr('Enter your name.')
    setBusy('save'); setErr(''); setSaved(false)
    try {
      const x = await saveProfile({ name, title })
      setP((v) => ({ ...v, ...x })); setName(x.name); setTitle(x.title); setSaved(true)
      onSaved?.({ name: x.name, role: x.title })
    } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const putPhoto = async (make) => {
    setBusy('photo'); setErr('')
    try {
      const photo = await savePhoto(await make())
      setP((v) => ({ ...v, photo }))
    } catch (x) { setErr(x?.name === 'PhotoError' ? x.message : friendly(x).text) } finally { setBusy('') }
  }
  const pickPhoto = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // so the same picture can be chosen again
    if (file) putPhoto(() => toProfilePhoto(file))
  }
  const removePhoto = async () => { await putPhoto(async () => ''); picker.current?.focus() }
  const out = async () => {
    setBusy('out'); setErr('')
    if (await signOut()) return onSignedOut(Boolean(p?.workspace) || !(p?.teams.length || p?.clients.length))
    setErr('You’re still signed in. Check your internet connection and try again.')
    setBusy('')
  }

  const email = session?.user?.email || ''
  const access = p ? accessRows(p) : []
  const titles = [...new Set([...(title ? [title] : []), ...JOB_ROLES.filter((r) => r !== 'Client')])]
  const dirty = p && (name.trim() !== p.name || title !== p.title)

  return (
    <main className="rv">
      <header className="rv-top">
        <span className="rv-brand">ADSYNC</span>
        <span className="po-who">Your profile</span>
        {p ? <a className="dp-pill dp-pill--light" href={p.workspace ? '#dashboard/today' : '#client-portal'}>{p.workspace ? 'Back to dashboard' : 'Back to portal'}</a> : <span />}
      </header>

      {session === undefined && <p className="rv-sub" role="status">Checking your sign-in…</p>}
      {session === null && (
        <section className="rv-card cp-signin">
          <h1>You’re not signed in</h1>
          <p>Sign in to see your profile.</p>
          <a className="dp-pill" href="#client-portal">Sign in</a>
        </section>
      )}
      {session && (
        <section className="rv-card pf-card" aria-label="Your profile">
          <div className="pf-head">
            <span className="pf-face" aria-hidden="true">{p && <Face name={p.name} email={email} photo={p.photo} />}</span>
            <div><h1>{p ? p.name || 'Add your name' : 'Your profile'}</h1><p className="rv-sub">{email}</p>
              {p && (
                <div className="pf-photo">
                  <label className="dp-pill dp-pill--light">{busy === 'photo' ? 'Saving…' : p.photo ? 'Change photo' : 'Add photo'}
                    <input ref={picker} type="file" accept="image/*" disabled={Boolean(busy)} onChange={pickPhoto} /></label>
                  {p.photo && <button type="button" className="dp-inline" disabled={Boolean(busy)} onClick={removePhoto}>Remove photo</button>}
                </div>
              )}
            </div>
          </div>
          {!p && !err && <p className="rv-sub" role="status">Loading your profile…</p>}
          {!p && err && <button type="button" className="dp-pill dp-pill--light" onClick={load}>Try again</button>}
          {p && (
            <>
              <h2>Your role</h2>
              {access.length ? (
                <ul className="pf-roles">{access.map((a) => <li key={a.key}><b>{a.role}</b><span>{a.where}</span><p>{a.can}</p></li>)}</ul>
              ) : (
                <>
                  <p>No role yet. If an agency invited you, sign in with the email they invited. If you run an agency, set up your workspace.</p>
                  <a className="dp-inline" href="#account">Set up my agency</a>
                </>
              )}
              <h2>Your details</h2>
              <form className="cp-form" onSubmit={save} noValidate>
                <label className="rv-field">Name<input autoComplete="name" maxLength={120} value={name} onChange={(e) => { setName(e.target.value); setSaved(false) }} /></label>
                {p.workspace && (
                  <label className="rv-field">Job title
                    <select value={title} onChange={(e) => { setTitle(e.target.value); setSaved(false) }}>
                      {!title && <option value="">Choose one</option>}
                      {titles.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>
                )}
                <p className="rv-sub">This name appears on your feedback and decisions.</p>
                <button type="submit" className="dp-pill" disabled={!dirty || Boolean(busy)}>{busy === 'save' ? 'Saving…' : 'Save'}</button>
              </form>
              {saved && !dirty && <p role="status">Saved.</p>}
            </>
          )}
          {err && <p className="rv-err" role="alert">{err}</p>}
          <div className="pf-out">
            <button type="button" className="dp-pill dp-pill--light" onClick={out} disabled={Boolean(busy)}>{busy === 'out' ? 'Logging out…' : 'Log out'}</button>
            <p className="rv-sub">Logs you out on this device only.</p>
          </div>
        </section>
      )}
    </main>
  )
}
