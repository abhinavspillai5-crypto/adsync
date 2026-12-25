import { useEffect, useRef, useState } from 'react'
import { friendly, myCard, portal } from '../lib/supabase.js'
import { Badge } from './Pages.jsx'
import { ChainTrack } from './ChainParts.jsx'

// A task as a teammate sees it: what to do, whose turn it is, notes, and one button for their own part.
// Assigning, editing and deleting stay with the owner (RealTaskDetail). The database checks all of this (supabase/team_tasks.sql).
const first = (n) => (n || '').split(' ')[0]
export default function TeamTaskDetail({ task, project, client, steps, isMe, mine: assigned, blockedBy, onChanged, onClose }) {
  const ref = useRef(null)
  const [notes, setNotes] = useState([])
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const people = steps.filter((s) => s.task_id === task.id).sort((a, b) => a.position - b.position)
  const cur = task.relay ? people.find((s) => !s.done_at) : null
  const loadNotes = () => portal.loadNotes(task.id).then(setNotes)
  useEffect(() => { loadNotes() }, [task.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.focus()
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
      if (e.key !== 'Tab' || !ref.current) return
      const f = [...ref.current.querySelectorAll('button, input, summary')].filter((x) => !x.disabled && x.offsetParent !== null)
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === ref.current)) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
    window.addEventListener('keydown', k, true)
    return () => { window.removeEventListener('keydown', k, true); prev?.focus?.() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (fn) => { setBusy(true); setErr(''); try { await fn() } catch (e) { setErr(friendly(e).text) } finally { setBusy(false) } }
  const finish = () => run(async () => { await (cur ? portal.teamStep(cur.id, true) : portal.teamTask(task.id, 'Done')); await onChanged() })
  const addNote = (e) => {
    e.preventDefault()
    const body = note.trim()
    if (body) run(async () => { await portal.add('portal_task_notes', { task_id: task.id, body: body.slice(0, 300), author_name: (await myCard()).name.slice(0, 80) }); setNote(''); await loadNotes() })
  }
  const track = people.map((s) => ({ key: s.id, label: first(s.person), state: !task.relay ? 'all' : s.done_at ? 'done' : s === cur ? 'up' : 'wait' }))
  const myTurn = assigned && task.status !== 'Done' && !blockedBy && (!cur || isMe(cur.person))
  return (
    <div className="scrim" onClick={onClose}>
      <div ref={ref} tabIndex={-1} className="dialog dp-dialog td" role="dialog" aria-modal="true" aria-labelledby="td-title" onClick={(e) => e.stopPropagation()}>
        <div className="dp-preview__head"><h2 id="td-title">{task.title}</h2><Badge>{task.status}</Badge></div>
        <p className="dp-muted td-meta">{client?.name || 'Client'} · {project?.name || 'Project'} · {task.due_on ? `due ${task.due_on}` : 'no due date'}</p>
        {task.description && <p className="td-brief">{task.description}</p>}
        {people.length > 0 && <ChainTrack steps={track} />}
        <section className={`nw${task.status === 'Done' ? ' is-done' : ''}`} aria-live="polite">
          <h3>{task.status === 'Done' ? 'All done' : myTurn ? 'It’s your turn' : blockedBy ? `Waiting for “${blockedBy.title}”` : cur ? `${first(cur.person)} is up` : 'Someone else is on this'}</h3>
          {myTurn && <div className="nw-acts"><button type="button" className="dp-pill" disabled={busy} onClick={finish}>{cur ? 'My part is done' : 'Mark done'}</button></div>}
          {!myTurn && task.status !== 'Done' && assigned && <p>You can finish your part when it’s your turn.</p>}
        </section>
        <section className="td-sec td-sec--open" aria-label="Notes">
          <h3>Notes · {notes.length}</h3>
          <ul className="td-notes">
            {notes.map((n) => <li key={n.id}><b>{n.author_name || 'Team'}</b> {n.body}</li>)}
            {!notes.length && <li className="dp-muted">No notes yet.</li>}
          </ul>
          <form className="td-add" onSubmit={addNote}>
            <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Add a note or link" aria-label="Add a note" />
            <button type="submit" className="dp-pill" disabled={busy || !note.trim()}>Add</button>
          </form>
        </section>
        {err && <p className="md-err" role="alert">{err}</p>}
        <div className="dialog__actions"><button type="button" className="btn btn--back btn--small" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
