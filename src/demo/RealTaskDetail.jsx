import { useEffect, useRef, useState } from 'react'
import { friendly, getSession, portal } from '../lib/supabase.js'
import { Badge } from './Pages.jsx'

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
  const addPerson = (e) => {
    e.preventDefault()
    const v = person.trim()
    if (!v) return
    if (v.length > 80) return setErr('Keep the name to 80 characters or fewer.')
    if (mine.length >= 20) return setErr('A task can have up to 20 people.')
    run(async () => { await portal.add('portal_task_steps', { task_id: task.id, position: (mine[mine.length - 1]?.position || 0) + 1, person: v }); setPerson('') })
  }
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

        <h3 className="td-h">Team {task.relay ? <small>· one after another</small> : mine.length > 1 ? <small>· everyone at once</small> : null}</h3>
        <ol className="td-team">
          {mine.map((s, i) => {
            const state = !task.relay ? 'all' : s.done_at ? 'done' : s === cur ? 'up' : 'wait'
            return (
              <li key={s.id} className={`td-person is-${state}`}>
                <span className="td-n" aria-hidden="true">{state === 'done' ? '✓' : i + 1}</span>
                <span className="td-who"><b>{s.person}</b></span>
                <em>{state === 'done' ? 'Finished' : state === 'up' ? 'Up now' : state === 'wait' ? `Waits for ${mine[i - 1]?.person.split(' ')[0]}` : ''}</em>
                {state === 'up'
                  ? <button type="button" className="dp-pill" disabled={busy} onClick={() => run(() => portal.change('portal_task_steps', s.id, { done_at: new Date().toISOString() }))}>Mark step done</button>
                  : <button type="button" className="dp-inline" disabled={busy} aria-label={`Remove ${s.person}`} onClick={() => run(() => portal.remove('portal_task_steps', s.id))}>Remove</button>}
              </li>
            )
          })}
          {!mine.length && <li className="dp-muted">No team added yet.</li>}
        </ol>
        <form className="td-add" onSubmit={addPerson}>
          <input value={person} maxLength={80} onChange={(e) => setPerson(e.target.value)} placeholder="Add a person, in the order they work" aria-label="Add a person" />
          <button type="submit" className="dp-pill dp-pill--light" disabled={busy || !person.trim()}>Add</button>
        </form>
        {mine.length > 1 && (
          <label className="td-switch"><input type="checkbox" checked={Boolean(task.relay)} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { relay: e.target.checked }))} /> Hand over one person at a time (each waits for the one before)</label>
        )}
        {task.relay && <p className="dp-muted td-hint">{cur ? `${cur.person.split(' ')[0]}’s turn. The task closes by itself when the last person finishes.` : 'Everyone has finished their step.'}</p>}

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
