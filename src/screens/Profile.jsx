import { useEffect, useRef, useState } from 'react'
import { friendly, getSession, isSupabaseConfigured, loadProfile, onAuthChange, savePhoto, saveProfile, signOut } from '../lib/supabase.js'
import { forgetFaces, initials } from '../components/PersonFace.jsx'
import { toProfilePhoto } from '../lib/photo.js'

// Your profile: #profile. One page for everyone who can sign in: agency owners, their teammates and clients.
// People change their own photo and name. The role is read from the database (who owns the workspace, what role the
// owner gave in the invite) and can't be changed here.
// The photo, or the initials when there is none. Blank until the name has loaded.
export const Face = ({ name, email, photo }) => (photo ? <img src={photo} alt="" /> : name || email ? initials(name, email) : '')

function accessRows(p) {
  return [
    ...(p.workspace ? [{ key: 'owner', role: 'Owner', where: p.workspace, can: 'You see every client, invite people, and look after quotes and invoices.' }] : []),
    ...p.teams.map((t) => ({ key: t.workspace_id, role: t.role || 'Teammate', where: t.name, can: 'You see the agency’s clients, upload designs and reply to feedback. Your agency’s owner sets your role.' })),
    ...p.clients.map((c) => ({ key: c.id, role: 'Client', where: c.name, can: 'You see only your own work, and you approve it or ask for changes.' })),
  ]
}

export default function Profile({ onSaved, onSignedOut }) {
  const [session, setSession] = useState(undefined)
  const [p, setP] = useState(null)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [saved, setSaved] = useState('')
  const picker = useRef(null)
  const editBtn = useRef(null)

  useEffect(() => {
    document.title = 'ADSYNC · Your profile'
    if (!isSupabaseConfigured) { setSession(null); return undefined }
    getSession().then(setSession).catch(() => setSession(null))
    return onAuthChange((ev, s) => setSession(s || null))
  }, [])
  const uid = session?.user?.id
  const load = () => { setErr(''); return loadProfile().then((x) => { setP(x); setName(x.name) }).catch((e) => setErr(friendly(e).text)) }
  useEffect(() => { setP(null); if (uid) load() }, [uid]) // eslint-disable-line react-hooks/exhaustive-deps

  const closeEdit = () => { setEditing(false); setErr(''); setTimeout(() => editBtn.current?.focus()) }
  const save = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setErr('Enter your name.')
    if (name.trim() === p.name) return closeEdit()
    setBusy('save'); setErr(''); setSaved('')
    try {
      const x = await saveProfile({ name, title: p.title }) // the stored title stays as it is
      setP((v) => ({ ...v, ...x })); setName(x.name); setSaved('Name saved.'); closeEdit()
      onSaved?.({ name: x.name, role: x.title })
    } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const putPhoto = async (make) => {
    setBusy('photo'); setErr(''); setSaved('')
    try {
      const photo = await savePhoto(await make())
      forgetFaces()
      setP((v) => ({ ...v, photo })); setSaved(photo ? 'Photo saved.' : 'Photo removed.')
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
  const works = Boolean(p && (p.workspace || p.teams.length))

  return (
    <main className="rv me">
      <header className="me-top">
        {p && <a href={works ? '#dashboard/today' : '#client-portal'}><span aria-hidden="true">←</span> {works ? 'Back to dashboard' : 'Back to portal'}</a>}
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
        <>
          <section className="me-card" aria-label="Your profile">
            <div className="me-band" aria-hidden="true" />
            <span className="me-face" aria-hidden="true">{p && <Face name={p.name} email={email} photo={p.photo} />}</span>
            <h1>{p ? p.name || 'Add your name' : 'Your profile'}</h1>
            {!p && !err && <p className="me-can" role="status">Loading your profile…</p>}
            {!p && err && <button type="button" className="dp-pill dp-pill--light" onClick={load}>Try again</button>}
            {p && (
              <>
                {access.map((a) => (
                  <div key={a.key} className="me-role"><b>{a.role} <span>at {a.where}</span></b><p className="me-can">{a.can}</p></div>
                ))}
                {!access.length && (
                  <div className="me-role">
                    <b>No role yet</b>
                    <p className="me-can">Invited by an agency? Sign in with the email they invited. Run an agency? <a className="dp-inline" href="#workspace">Set it up</a>.</p>
                  </div>
                )}
                <dl className="me-rows">
                  <div>
                    <dt>Photo</dt>
                    <dd>{p.photo ? 'Added' : 'Not added'}<small>Only people working on the same client see it.</small></dd>
                    <span className="me-acts">
                      {p.photo && <button type="button" disabled={Boolean(busy)} onClick={removePhoto}>Remove<span className="sr-only"> photo</span></button>}
                      <label className="me-pick">{busy === 'photo' ? 'Saving…' : p.photo ? 'Change' : 'Add'}<span className="sr-only"> photo</span>
                        <input ref={picker} type="file" accept="image/*" disabled={Boolean(busy)} onChange={pickPhoto} /></label>
                    </span>
                  </div>
                  <div>
                    <dt>Name</dt>
                    {editing ? (
                      <dd className="me-wide">
                        <form onSubmit={save} noValidate>
                          <input aria-label="Name" autoComplete="name" autoFocus maxLength={120} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') { setName(p.name); closeEdit() } }} />
                          <button type="submit" className="dp-pill" disabled={Boolean(busy)}>{busy === 'save' ? 'Saving…' : 'Save'}</button>
                          <button type="button" className="dp-pill dp-pill--light" disabled={Boolean(busy)} onClick={() => { setName(p.name); closeEdit() }}>Cancel</button>
                        </form>
                      </dd>
                    ) : (
                      <>
                        <dd>{p.name || 'Not added'}<small>Shown on your feedback and decisions.</small></dd>
                        <span className="me-acts"><button ref={editBtn} type="button" disabled={Boolean(busy)} onClick={() => { setSaved(''); setErr(''); setEditing(true) }}>Edit<span className="sr-only"> name</span></button></span>
                      </>
                    )}
                  </div>
                  <div><dt>Email</dt><dd>{email}<small>You sign in with this.</small></dd></div>
                </dl>
              </>
            )}
            {err && <p className="rv-err" role="alert">{err}</p>}
            <p className="me-ok" role="status">{saved}</p>
          </section>
          <div className="me-out">
            <button type="button" onClick={out} disabled={Boolean(busy)}>{busy === 'out' ? 'Logging out…' : 'Log out'}</button>
            <small>On this device only</small>
          </div>
        </>
      )}
    </main>
  )
}
