import { useEffect, useRef, useState } from 'react'
import { autoLook } from '../components/BrandArt.jsx'
import { friendly, portal, reviewLink, requests } from '../lib/supabase.js'
import { ACCEPT, MAX } from './RealProof.jsx'

// The main job of the app on one screen: choose the client, add the design, get a link the client can open without an
// account. It makes the same rows the Approvals page shows (a client if new, an approval, its file, a review link).
const NEW = 'new'
const today = () => new Date().toLocaleDateString('en-CA')
const nameOf = (f) => f.name.replace(/\.[^.]+$/, '').replace(/[._-]+/g, ' ').trim().replace(/^./, (x) => x.toUpperCase()).slice(0, 160)

// Set by "Send the design" on a client request (Requests.jsx), so nothing has to be typed twice.
const readJob = (clients) => {
  try { const j = JSON.parse(sessionStorage.getItem('adsync.job')); return j && clients.some((c) => c.id === j.clientId) ? j : null } catch { return null }
}

export default function SendDesign({ clients, canAddClient, onDone, onAnother }) {
  const [job] = useState(() => readJob(clients))
  useEffect(() => { try { sessionStorage.removeItem('adsync.job') } catch { /* ignore */ } }, []) // used once
  const [clientId, setClientId] = useState(job?.clientId || clients.find((c) => !c.is_sample)?.id || (canAddClient ? NEW : clients[0]?.id || '')) // never a sample by default
  const [newName, setNewName] = useState('')
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState(job?.title || '')
  const [named, setNamed] = useState(Boolean(job)) // the person typed a name, so the file name no longer fills it in
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)
  // What is already saved. If a later step fails, pressing the button again carries on from there instead of saving twice.
  const saved = useRef({ client: null, approval: null, file: null })
  const locked = Boolean(saved.current.approval)

  const pick = (f) => {
    if (!f) return
    if (!ACCEPT.split(',').includes(f.type)) return setErr('That file type isn’t allowed. Use PNG, JPG, WebP, GIF, PDF, MP4, WebM or MOV.')
    if (f.size > MAX) return setErr(`${f.name} is too big. The limit is 25 MB.`)
    setErr(''); setFile(f)
    if (!named) setTitle(nameOf(f))
  }
  const copy = async (u) => { try { await navigator.clipboard.writeText(u); setCopied(true) } catch { setCopied(false) } }
  const send = async (e) => {
    e.preventDefault(); setErr('')
    const done = saved.current
    const brand = newName.trim().replace(/\s+/g, ' ')
    if (!done.client && clientId === NEW && brand.length < 2) return setErr('Write the client’s name.')
    if (!file) return setErr('Add the design you want approved.')
    if (title.trim().length < 2) return setErr('Give the design a name, like Diwali poster.')
    try {
      if (!done.client) {
        const same = clients.find((c) => c.name.trim().toLowerCase() === brand.toLowerCase())
        if (clientId !== NEW) done.client = clients.find((c) => c.id === clientId)
        else if (same) done.client = same
        else {
          setBusy('Adding the client…')
          const l = autoLook(brand)
          done.client = await portal.add('portal_clients', { name: brand.slice(0, 120), brand_a: l.a, brand_b: l.b, brand_pattern: l.pattern, brand_mark: l.mark, brand_label: l.name })
        }
      }
      if (!done.approval) {
        setBusy('Saving…')
        done.approval = await portal.add('portal_approvals', { client_id: done.client.id, title: title.trim().slice(0, 160), version: 'v1', stage: 'Client review', requested_on: today() })
      }
      if (job && done.client.id === job.clientId) await requests.attach(job.requestId, done.approval.id)
      if (done.file !== file) { setBusy('Uploading the design…'); await portal.uploadFile(done.approval, file); done.file = file }
      setBusy('Making the link…')
      const u = reviewLink.url(await portal.createReviewLink(done.approval.id))
      setUrl(u); copy(u)
    } catch (x) { setErr(`${friendly(x).text}${done.approval ? ' Nothing is lost: press the button to try again.' : ''}`) } finally { setBusy('') }
  }

  if (url) {
    const { client, approval } = saved.current
    const msg = `Hi! Please review “${approval.title}”: ${url}`
    return (
      <div className="dp-card sd sd--done">
        <h2>Ready to send to {client.name}</h2>
        <p className="dp-muted" role="status">They open the link on their phone and approve it or ask for changes. No login needed. It works for 7 days.</p>
        <label className="sr-only" htmlFor="sd-url">Review link</label>
        <input id="sd-url" className="sd-url" readOnly value={url} onFocus={(e) => e.target.select()} />
        <div className="sl-acts">
          <a className="dp-pill sd-main" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
          <button type="button" className="dp-pill dp-pill--light" onClick={() => copy(url)}>{copied ? 'Copied' : 'Copy link'}</button>
        </div>
        <p className="dp-muted">You’ll see the answer in Approvals. This link is shown only once; you can make a new one there.</p>
        <div className="sl-acts">
          <button type="button" className="dp-inline" onClick={onDone}>See it in Approvals</button>
          <button type="button" className="dp-inline" onClick={onAnother}>Send another design</button>
        </div>
      </div>
    )
  }
  if (!clientId) return <div className="dp-card sd"><p className="dp-muted">Your agency hasn’t added a client yet. Ask them to add one first.</p></div>
  return (
    <form className="dp-card sd" onSubmit={send} noValidate>
      <label className="dp-field"><span>Client</span>
        {clients.length > 0 && (
          <select value={clientId} disabled={locked || Boolean(busy)} onChange={(e) => setClientId(e.target.value)}>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            {canAddClient && <option value={NEW}>+ New client</option>}
          </select>
        )}
        {clientId === NEW && <input value={newName} maxLength={120} disabled={locked || Boolean(busy)} aria-label="New client’s name" placeholder="e.g. Sample Café" onChange={(e) => setNewName(e.target.value)} />}
      </label>
      <div className="dp-field"><span id="sd-file">Design</span>
        <label className={`sd-drop${file ? ' has-file' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!busy) pick(e.dataTransfer.files?.[0]) }}>
          <input type="file" accept={ACCEPT} className="sr-only" aria-labelledby="sd-file sd-pick" disabled={Boolean(busy)} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
          <b id="sd-pick">{file ? file.name : 'Choose a file or drop it here'}</b>
          <small>{file ? 'Press to choose a different one' : 'Picture, PDF or video, up to 25 MB'}</small>
        </label>
      </div>
      <label className="dp-field"><span>Name</span><input value={title} maxLength={160} disabled={locked || Boolean(busy)} placeholder="e.g. Diwali poster" onChange={(e) => { setTitle(e.target.value); setNamed(true) }} /></label>
      <button type="submit" className="dp-pill sd-main" disabled={Boolean(busy)}>{busy || 'Get the link'}</button>
      {err && <p className="md-err" role="alert">{err}</p>}
    </form>
  )
}
