import { useEffect, useRef, useState } from 'react'
import { friendly, getSession, portal } from '../lib/supabase.js'
import { Badge } from './Pages.jsx'
import { MAX_TEAM, tierOf } from './agencySize.js'
import { REMINDER_TONE } from './chain.js'

// A real task opened up (signed-in agency). Same layout as the demo's, but every change is saved to the database and
// the database enforces the order: nobody can finish a step before the people before them, and the task closes itself.
export default function RealTaskDetail({ task, project, client, campaigns, steps, onChanged, onClose }) {
  const ref = useRef(null)
  const [desc, setDesc] = useState(task.description || '')
  const [notes, setNotes] = useState([])
  const [note, setNote] = useState('')
  const [person, setPerson] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [rem, setRem] = useState([])
  useEffect(() => { if (task.client_step) portal.loadReminders(task.id).then(setRem) }, [task.id, task.client_step])
  const [roster, setRoster] = useState({ size: '', people: [] })
  useEffect(() => { portal.roster().then(setRoster).catch(() => {}) }, [])
  const tier = tierOf(roster.size)
  const mine = steps.filter((s) => s.task_id === task.id).sort((a, b) => a.position - b.position)
  const cur = task.relay ? mine.find((s) => !s.done_at) : null
  const loadNotes = () => portal.loadNotes(task.id).then(setNotes)
  useEffect(() => { loadNotes() }, [task.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = ref.current
    const prev = document.activeElement
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
      if (e.key !== 'Tab' || !el) return
      const f = [...el.querySelectorAll('button, [href], input, select, textarea')].filter((x) => !x.disabled && x.offsetParent !== null)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', k, true)
    return () => { window.removeEventListener('keydown', k, true); prev?.focus?.() }
  }, [onClose])
  const run = async (fn) => {
    setBusy(true); setErr('')
    try { await fn(); await onChanged() } catch (e) { setErr(friendly(e)) } finally { setBusy(false) }
  }
  const taken = new Set(mine.map((x) => x.person.toLowerCase()))
  const q = person.trim().toLowerCase()
  const matches = roster.people.filter((p) => !taken.has(p.name.toLowerCase()) && (!q || `${p.name} ${p.role}`.toLowerCase().includes(q)))
  const rowsFor = (names) => names.map((n, i) => ({ task_id: task.id, position: (mine[mine.length - 1]?.position || 0) + 1 + i, person: n }))
  const addNames = (names) => {
    const clean = names.map((n) => n.trim().slice(0, 80)).filter((n) => n && !taken.has(n.toLowerCase()))
    if (!clean.length) return
    if (mine.length + clean.length > MAX_TEAM) return setErr(`A task can have up to ${MAX_TEAM} people.`)
    run(async () => {
      await portal.addMany('portal_task_steps', rowsFor(clean))
      // The first time a task gets a team of two or more it starts as a chain (one after another); the switch below turns it off.
      if (mine.length < 2 && mine.length + clean.length >= 2 && !task.relay) await portal.change('portal_tasks', task.id, { relay: true })
      setPerson('')
    })
  }
  const addPerson = (e) => { e.preventDefault(); addNames([person]) }
  const addNote = (e) => {
    e.preventDefault()
    const v = note.trim()
    if (!v) return
    run(async () => {
      const s = await getSession()
      await portal.add('portal_task_notes', { task_id: task.id, body: v.slice(0, 300), author_name: (s?.user?.email || '').split('@')[0].slice(0, 80) })
      setNote(''); await loadNotes()
    })
  }
  return (
    <div className="scrim" onClick={onClose}>
      <div ref={ref} className="dialog dp-dialog td" role="dialog" aria-modal="true" aria-labelledby="td-title" onClick={(e) => e.stopPropagation()}>
        <div className="dp-preview__head"><h2 id="td-title">{task.title}</h2><Badge>{task.status}</Badge></div>
        <p className="dp-muted td-meta">{client?.name || 'Client'} · {project?.name || 'Project'} · {task.due_on ? `due ${task.due_on}` : 'no due date'}{task.assignee ? ` · ${task.assignee}` : ''}</p>

        <label className="td-h" htmlFor="td-camp" style={{ display: 'block' }}>Campaign</label>
        <select id="td-camp" className="td-text" value={task.campaign_id || ''} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { campaign_id: e.target.value || null }))}>
          <option value="">No campaign</option>
          {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <h3 className="td-h">About this task</h3>
        <textarea className="td-text" rows={3} maxLength={1000} value={desc} placeholder="What is this task, and what does “done” look like?" onChange={(e) => setDesc(e.target.value)} />
        {desc !== (task.description || '') && <button type="button" className="dp-pill dp-pill--light td-save" disabled={busy} onClick={() => run(() => portal.change('portal_tasks', task.id, { description: desc }))}>Save details</button>}

        <label className="td-switch"><input type="checkbox" checked={Boolean(task.client_step)} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { client_step: e.target.checked }))} /> This step is the client’s turn (they reply in their portal)</label>
        {task.client_step && (
          <section className="td-client" aria-label="Client step">
            <h3 className="td-h">This step is with {client?.name || 'the client'}</h3>
            <p className="dp-muted td-hint">{task.status === 'Done' ? 'The client has replied.' : 'They see it under “Waiting on you” in their portal once everything before it is done, and the next step unlocks when they reply.'}</p>
            <ul className="td-notes">
              {rem.map((r, i) => <li key={r.id}><b>Reminder {i + 1}</b> {REMINDER_TONE[Math.min(i, REMINDER_TONE.length - 1)]} · {new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</li>)}
              {!rem.length && <li className="dp-muted">No reminders logged yet.</li>}
            </ul>
            {task.status !== 'Done' && (
              <div className="td-client-acts">
                <button type="button" className="dp-pill dp-pill--light" disabled={busy || rem.length >= 5} onClick={() => run(async () => { await portal.add('portal_task_reminders', { task_id: task.id }); setRem(await portal.loadReminders(task.id)) })}>Log a reminder</button>
                <button type="button" className="dp-pill" disabled={busy} onClick={() => run(() => portal.change('portal_tasks', task.id, { status: 'Done' }))}>Client has replied</button>
              </div>
            )}
            <p className="dp-muted td-hint">Reminders are only logged here. Nothing is emailed.</p>
          </section>
        )}
        {tier === 'solo' ? (
          <p className="dp-muted td-hint">You’re the only member of this workspace, so there is nobody to hand this task to. Invite teammates and you can assign people here, one after another.</p>
        ) : (
          <>
            <h3 className="td-h">Team · {mine.length} {mine.length === 1 ? 'person' : 'people'} {task.relay ? <small>· one after another</small> : mine.length > 1 ? <small>· everyone at once</small> : null}</h3>
            <ol className={`td-team${mine.length > 6 ? ' td-team--scroll' : ''}`}>
              {mine.map((s, i) => {
                const state = !task.relay ? 'all' : s.done_at ? 'done' : s === cur ? 'up' : 'wait'
                return (
                  <li key={s.id} className={`td-person is-${state}`}>
                    <span className="td-n" aria-hidden="true">{state === 'done' ? '✓' : i + 1}</span>
                    <span className="td-who"><b>{s.person}</b></span>
                    <em>{state === 'done' ? 'Finished' : state === 'up' ? 'Up now' : state === 'wait' ? `Waits for ${mine[i - 1]?.person.split(' ')[0]}` : ''}</em>
                    {state === 'up'
                      ? <button type="button" className="dp-pill" disabled={busy} onClick={() => run(() => portal.change('portal_task_steps', s.id, { done_at: new Date().toISOString() }))}>Mark step done</button>
                      : <button type="button" className="dp-inline" disabled={busy || Boolean(s.done_at)} aria-label={`Remove ${s.person}`} onClick={() => run(() => portal.remove('portal_task_steps', s.id))}>Remove</button>}
                  </li>
                )
              })}
              {!mine.length && <li className="dp-muted">No team added yet.</li>}
            </ol>
            <form className="td-add" onSubmit={addPerson}>
              <input value={person} maxLength={80} onChange={(e) => setPerson(e.target.value)} placeholder={roster.people.length ? 'Search your team, or type a name' : 'Type a name, in the order they work'} aria-label="Add a person" />
              <button type="submit" className="dp-pill dp-pill--light" disabled={busy || !person.trim()}>Add</button>
            </form>
            {(q || tier === 'large') && matches.length > 0 && (
              <ul className={`td-pick${tier === 'large' ? ' td-pick--tall' : ''}`} aria-label="Team members">
                {matches.slice(0, tier === 'large' ? 60 : 8).map((p) => (
                  <li key={p.name}><button type="button" disabled={busy} onClick={() => addNames([p.name])}><b>{p.name}</b><small>{p.role}</small></button></li>
                ))}
              </ul>
            )}
            {roster.people.length > 1 && matches.length > 0 && !q && (
              <button type="button" className="dp-inline td-all" disabled={busy} onClick={() => addNames(matches.map((p) => p.name))}>Add the whole team ({matches.length})</button>
            )}
            {mine.length > 1 && (
              <label className="td-switch"><input type="checkbox" checked={Boolean(task.relay)} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { relay: e.target.checked }))} /> Hand over one person at a time (each waits for the one before)</label>
            )}
            {task.relay && <p className="dp-muted td-hint">{cur ? `${cur.person.split(' ')[0]}’s turn. The task closes by itself when the last person finishes.` : 'Everyone has finished their step.'}</p>}
          </>
        )}

        <h3 className="td-h">Updates and information</h3>
        <ul className="td-notes">
          {notes.map((n) => <li key={n.id}><b>{n.author_name || 'Team'}</b> {n.body}</li>)}
          {!notes.length && <li className="dp-muted">Nothing added yet.</li>}
        </ul>
        <form className="td-add" onSubmit={addNote}>
          <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Add a note, link or detail for the team" aria-label="Add a note" />
          <button type="submit" className="dp-pill" disabled={busy || !note.trim()}>Add</button>
        </form>
        {err && <p className="md-err" role="alert">{err}</p>}
        <div className="dialog__actions"><button type="button" className="btn btn--back btn--small" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
