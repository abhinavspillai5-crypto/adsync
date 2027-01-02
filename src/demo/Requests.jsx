import { useEffect, useState } from 'react'
import { friendly, portal, requests } from '../lib/supabase.js'

// Dashboard card: the request link, new briefs from clients, and who each one goes to.
const day = (d) => (d ? new Date(`${d}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '')

export default function Requests({ rows, team, names, onChanged }) {
  const [list, setList] = useState(null) // null: not loaded, or the database step isn't there yet
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [who, setWho] = useState({})
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const load = () => requests.list().then(setList)
  useEffect(() => { load().catch(() => setList(null)) }, [])
  if (!list) return null

  const getLink = async () => {
    setErr('')
    try { const url = requests.url(await requests.link()); setLink(url); try { await navigator.clipboard.writeText(url); setCopied(true) } catch { setCopied(false) } } catch (x) { setErr(friendly(x).text) }
  }
  // Give a brief to someone: it becomes a task under that client's "Requests" project.
  const assign = async (r) => {
    const person = (who[r.id] || '').trim()
    if (!person) return setErr('Choose who does it first.')
    setBusy(r.id); setErr('')
    try {
      const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
      const client = rows.clients.find((c) => same(c.name, r.business)) || await portal.add('portal_clients', { name: r.business })
      const project = rows.projects.find((p) => p.client_id === client.id && p.name === 'Requests') || await portal.add('portal_projects', { client_id: client.id, name: 'Requests', status: 'Active' })
      await portal.add('portal_tasks', { project_id: project.id, title: `${r.what}: ${r.details}`.slice(0, 160), assignee: person.slice(0, 80), due_on: r.need_by || null })
      await requests.update(r.id, { status: 'Assigned', assignee: person.slice(0, 80), client_id: client.id })
      await onChanged(); await load()
    } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const close = async (r) => {
    setBusy(r.id); setErr('')
    try { await requests.update(r.id, { status: 'Closed' }); await load() } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const fresh = team ? [] : list.filter((r) => r.status === 'New')
  const given = list.filter((r) => r.status === 'Assigned')
  if (team && !given.length) return null
  const brief = (r) => (
    <>
      <b>{r.what} · {r.business}</b>
      <small>{[`from ${r.from_name}`, r.size, r.need_by && `needed by ${day(r.need_by)}`, r.phone].filter(Boolean).join(' · ')}</small>
      <p className="rq-text">{r.details}</p>
      {r.sample_link && <a className="dp-inline" href={r.sample_link} target="_blank" rel="noopener noreferrer">Open their example</a>}
    </>
  )
  return (
    <div className="dp-card rq-card">
      <div className="dp-card__head">
        <h2>{team ? 'Client briefs' : `New requests · ${fresh.length}`}</h2>
        {!team && <button type="button" className="dp-pill dp-pill--light" onClick={getLink}>Get request link</button>}
      </div>
      {link && (
        <div className="sl-made" role="status">
          <input readOnly value={link} aria-label="Request link" onFocus={(e) => e.target.select()} />
          <div className="sl-acts">
            <span>{copied ? 'Copied.' : 'Copy it from the box.'}</span>
            <a className="dp-pill dp-pill--light" href={`https://wa.me/?text=${encodeURIComponent(`Tell us what you need here: ${link}`)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
          </div>
        </div>
      )}
      {!team && !fresh.length && <p className="dp-muted">Send the request link to a client. What they fill in shows up here.</p>}
      {err && <p className="md-err" role="alert">{err}</p>}
      {fresh.map((r) => (
        <div key={r.id} className="rq-item">
          {brief(r)}
          <div className="rq-give">
            {names.map((n) => <button key={n} type="button" className="chip chip--pill" aria-pressed={who[r.id] === n} onClick={() => setWho((v) => ({ ...v, [r.id]: n }))}>{n}</button>)}
            <input aria-label="Who does it" placeholder="Designer’s name" maxLength={80} value={who[r.id] || ''} onChange={(e) => setWho((v) => ({ ...v, [r.id]: e.target.value }))} />
            <button type="button" className="dp-pill" disabled={busy === r.id} onClick={() => assign(r)}>{busy === r.id ? 'Giving…' : 'Give the work'}</button>
            <button type="button" className="dp-link" disabled={busy === r.id} onClick={() => close(r)}>Dismiss</button>
          </div>
        </div>
      ))}
      {given.length > 0 && (
        <details className="ad-trail">
          <summary>{team ? 'Read the briefs' : 'Given to your team'} ({given.length})</summary>
          {given.map((r) => <div key={r.id} className="rq-item">{brief(r)}<small>With {r.assignee}</small><button type="button" className="dp-link" disabled={busy === r.id || team} hidden={Boolean(team)} onClick={() => close(r)}>Mark finished</button></div>)}
        </details>
      )}
    </div>
  )
}
