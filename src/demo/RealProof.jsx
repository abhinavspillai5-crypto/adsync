import { useEffect, useRef, useState } from 'react'
import PersonFace from '../components/PersonFace.jsx'
import { friendly, portal } from '../lib/supabase.js'

// Proof room on a real approval: the file being approved (supabase/approval_files.sql) and feedback pins, each a
// "must change" or "my taste" note (supabase/proof_pins.sql). On a picture, a pin can sit on the spot it is about.
// The database decides who wrote a pin, that only the agency marks one fixed, and that only the agency uploads.
const KINDS = { must: 'Must change', taste: 'My taste' }
export const MAX = 25 * 1024 * 1024
export const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,application/pdf,video/mp4,video/webm,video/quicktime'
const size = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const isImg = (f) => f?.mime?.startsWith('image/')

// Signed links last an hour; keep them for 50 minutes so re-renders don't ask again.
const urls = new Map()
function useFileUrl(path, open = portal.fileUrl) {
  const [url, setUrl] = useState(() => urls.get(path)?.url || '')
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!path) return undefined
    const hit = urls.get(path)
    if (hit && hit.until > Date.now()) { setUrl(hit.url); return undefined }
    let live = true
    setUrl(''); setErr('')
    open(path).then((u) => { urls.set(path, { url: u, until: Date.now() + 50 * 60000 }); if (live) setUrl(u) }).catch((e) => live && setErr(friendly(e).text))
    return () => { live = false }
  }, [path])
  return [url, err]
}

function Preview({ fileUrl, file, pins, draft, canPin, onSpot, hot, setHot }) {
  const [url, err] = useFileUrl(file.path, fileUrl)
  const ref = useRef(null)
  if (err) return <p className="rv-err" role="alert">{err}</p>
  if (!url) return <div className="pf-wait" role="status">Loading {file.name}…</div>
  if (file.mime.startsWith('video/')) return <video className="pf-media" src={url} controls preload="metadata" />
  if (!isImg(file)) return <a className="dp-pill dp-pill--light pf-open" href={url} target="_blank" rel="noopener noreferrer">Open {file.name}</a>
  const click = (e) => {
    if (!canPin) return
    const r = ref.current.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
    onSpot({ fileId: file.id, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 })
  }
  return (
    <div ref={ref} className={`pr-stage pf-stage${canPin ? ' pr-stage--live' : ''}`} onClick={click}>
      <img src={url} alt={file.name} className="pf-media" draggable={false} />
      {pins.map((p) => (
        <span key={p.id} className={`pr-pin pr-pin--${p.kind}${p.status === 'Resolved' ? ' is-done' : ''}${hot === p.id ? ' is-hot' : ''}`}
          style={{ left: `${p.x}%`, top: `${p.y}%` }} onMouseEnter={() => setHot(p.id)} onMouseLeave={() => setHot('')}
          onClick={(e) => e.stopPropagation()} aria-label={`Pin ${p.n}: ${p.body}`}>{p.n}</span>
      ))}
      {draft?.fileId === file.id && <span className="pr-pin pr-pin--draft" style={{ left: `${draft.x}%`, top: `${draft.y}%` }} aria-hidden="true">+</span>}
    </div>
  )
}

export default function RealProof({ approval, pins, role, onChanged, files = [], onFiles, addPin, fileUrl }) {
  // fileUrl: a review link opens its own files with its key.
  // addPin: a review link passes its own (no account); everyone else adds pins as themselves.
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [spot, setSpot] = useState(null)
  const [hot, setHot] = useState('')
  const [pick, setPick] = useState('')
  const list = pins.filter((p) => p.approval_id === approval.id).map((p, i) => ({ ...p, n: i + 1 }))
  const must = list.filter((p) => p.kind === 'must' && p.status === 'Open').length
  const taste = list.filter((p) => p.kind === 'taste' && p.status === 'Open').length
  const closed = Boolean(approval.decision) && role === 'Client'
  const mine = (files || []).filter((f) => f.approval_id === approval.id)
  const current = mine.filter((f) => f.version === approval.version)
  const older = mine.filter((f) => f.version !== approval.version)
  const shown = current.find((f) => f.id === pick) || current[0]
  const canUpload = role === 'Team' && !approval.decision && Boolean(onFiles)

  const save = async (e) => {
    e.preventDefault()
    if (!kind) return setErr('Say whether this is a must-change or just your taste.')
    if (text.trim().length < 2) return setErr('Write a short comment.')
    setBusy('new'); setErr('')
    try { await (addPin || portal.addPin)(approval.id, kind, text.trim().slice(0, 300), spot); setKind(''); setText(''); setSpot(null); setOpen(false); await onChanged() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const flip = async (p) => {
    setBusy(p.id); setErr('')
    try { await portal.setPinStatus(p.id, p.status === 'Resolved' ? 'Open' : 'Resolved'); await onChanged() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const upload = async (e) => {
    const chosen = [...(e.target.files || [])]
    e.target.value = ''
    if (!chosen.length) return
    const big = chosen.find((f) => f.size > MAX)
    if (big) return setErr(`${big.name} is too big. The limit is 25 MB.`)
    setBusy('up'); setErr('')
    try { for (const f of chosen) await portal.uploadFile(approval, f); await onFiles() } catch (x) { setErr(friendly(x).text); await onFiles() } finally { setBusy('') }
  }
  const remove = async (f) => {
    if (!window.confirm(`Remove ${f.name}? The client will no longer see it.`)) return
    setBusy(f.id); setErr('')
    try { await portal.removeFile(f); await onFiles() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }

  return (
    <div className="pr pr--real" aria-label={`Feedback on ${approval.title}`}>
      {shown && (
        <div className="pf">
          {current.length > 1 && (
            <div className="pf-tabs" role="tablist" aria-label="Files in this version">
              {current.map((f) => <button key={f.id} type="button" role="tab" aria-selected={f.id === shown.id} className="chip chip--pill" onClick={() => setPick(f.id)}>{f.name}</button>)}
            </div>
          )}
          <Preview fileUrl={fileUrl} file={shown} pins={list.filter((p) => p.file_id === shown.id && p.x != null)} draft={spot} hot={hot} setHot={setHot}
            canPin={!closed && isImg(shown)} onSpot={(s) => { setSpot(s); setOpen(true); setErr('') }} />
          <small className="pf-meta">{shown.name} · {size(shown.size_bytes)} · {approval.version}{!closed && isImg(shown) ? ' · Click the picture to pin feedback on a spot' : ''}</small>
        </div>
      )}
      {canUpload && (
        <div className="pf-up">
          {current.map((f) => (
            <span key={f.id} className="pf-file">{f.name} <small>{size(f.size_bytes)}</small>
              <button type="button" className="dp-link" disabled={busy === f.id} onClick={() => remove(f)} aria-label={`Remove ${f.name}`}>Remove</button></span>
          ))}
          <label className={`dp-pill dp-pill--light pf-pick${busy === 'up' ? ' is-busy' : ''}`}>
            {busy === 'up' ? 'Uploading…' : `Upload ${approval.version} file`}
            <input type="file" accept={ACCEPT} multiple className="sr-only" disabled={busy === 'up'} onChange={upload} />
          </label>
          <small className="pf-meta">PNG, JPG, WebP, GIF, PDF or video, up to 25 MB. Only your agency, this client and people you send a review link can open it.</small>
        </div>
      )}
      {!shown && !canUpload && <p className="pf-meta">{files ? `No file attached to ${approval.version} yet.` : 'Loading the file…'}</p>}

      <div className="pr-sum" role="status">
        {(must > 0 || !approval.decision) && <span className="pr-chip pr-chip--must">{must} must-change open</span>}
        {(taste > 0 || !approval.decision) && <span className="pr-chip pr-chip--taste">{taste} taste</span>}
        {!closed && <button type="button" className="dp-link" aria-expanded={open} onClick={() => { setOpen((v) => !v); setSpot(null); setErr('') }}>{open ? 'Close' : 'Add feedback +'}</button>}
      </div>
      {open && (
        <form className="pr-form" onSubmit={save} noValidate>
          {spot && <p className="pr-hint">Pinned to a spot on the picture. <button type="button" className="dp-link" onClick={() => setSpot(null)}>Remove spot</button></p>}
          <fieldset>
            <legend>What kind of comment is this?</legend>
            {Object.entries(KINDS).map(([k, label]) => <button key={k} type="button" className={`chip chip--pill pr-kind pr-kind--${k}`} aria-pressed={kind === k} onClick={() => { setKind(k); setErr('') }}>{label}</button>)}
            <small>{kind === 'must' ? 'This has to be fixed before it can be approved.' : kind === 'taste' ? 'The team may take it or leave it.' : 'Pick one so the team knows how urgent it is.'}</small>
          </fieldset>
          <label className="sr-only" htmlFor={`rp-${approval.id}`}>Feedback</label>
          <textarea id={`rp-${approval.id}`} rows={2} maxLength={300} value={text} placeholder={spot ? 'What should change at this spot?' : 'Your comment'} onChange={(e) => { setText(e.target.value); setErr('') }} />
          <div className="dp-actions"><button type="submit" className="dp-pill" disabled={busy === 'new'}>{busy === 'new' ? 'Saving…' : 'Add'}</button></div>
        </form>
      )}
      {err && <p className="rv-err" role="alert">{err}</p>}
      {list.length > 0 && (
        <ol className="pr-list" aria-label="Feedback">
          {list.map((p) => (
            <li key={p.id} className={`pr-item${p.status === 'Resolved' ? ' is-done' : ''}${hot === p.id ? ' is-hot' : ''}`} onMouseEnter={() => setHot(p.id)} onMouseLeave={() => setHot('')}>
              <span className={`pr-num pr-num--${p.kind}`}>{p.n}</span>
              <PersonFace id={p.author_id} name={p.author_name || p.role} />
              <span className="pr-body"><b>{KINDS[p.kind]}</b> <em>{p.author_name || p.role}{p.role === 'Team' ? ' · Team' : ''}{p.x != null ? ' · on the picture' : ''}</em><span>{p.body}</span></span>
              {p.status === 'Resolved' && <span className="pr-chip pr-chip--done">{p.kind === 'taste' ? 'Noted' : 'Fixed'}</span>}
              {role === 'Team' && <button type="button" className="dp-link" disabled={busy === p.id} onClick={() => flip(p)}>{p.status === 'Resolved' ? 'Reopen' : p.kind === 'taste' ? 'Mark noted' : 'Mark fixed'}</button>}
            </li>
          ))}
        </ol>
      )}
      {older.length > 0 && (
        <details className="ad-trail">
          <summary>Earlier versions ({older.length} {older.length === 1 ? 'file' : 'files'})</summary>
          <ol>{older.map((f) => <OldFile key={f.id} file={f} />)}</ol>
        </details>
      )}
    </div>
  )
}

function OldFile({ file }) {
  const [want, setWant] = useState(false)
  const [url, err] = useFileUrl(want ? file.path : '')
  return (
    <li><b>{file.version}</b> {file.name} <small>{size(file.size_bytes)} · {new Date(file.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</small>
      {!want ? <button type="button" className="dp-link" onClick={() => setWant(true)}>Get link</button>
        : url ? <a href={url} target="_blank" rel="noopener noreferrer">Open</a> : err ? <span className="rv-err">{err}</span> : <span>…</span>}
    </li>
  )
}
