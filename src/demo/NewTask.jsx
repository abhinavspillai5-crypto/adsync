import { useEffect, useState } from 'react'
import { TEAM } from './data.js'
import { friendly, portal } from '../lib/supabase.js'

// "New task" panel: pick a project, write the task, choose who it's for and when it's due.
// SampleNewTask changes only the in-memory demo; RealNewTask saves to the signed-in agency's own rows.

const DEMO_TODAY = Date.UTC(2026, 10, 11) // the demo's "today" is 11 Nov 2026
function dueFields(iso) {
  if (!iso) return { due: 'No due date', dueKey: 9 }
  const d = new Date(`${iso}T00:00:00Z`)
  const days = Math.round((d.getTime() - DEMO_TODAY) / 86400000)
  const label = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  return { due: days === 0 ? `Today · ${label}` : days === 1 ? `Tomorrow · ${label}` : label, dueKey: Math.max(-1, Math.min(days, 9)) }
}

const Field = ({ label, children }) => <label className="dp-field"><span>{label}</span>{children}</label>

export function SampleNewTask({ projects, addTask, onClose, onAdded }) {
  const [title, setTitle] = useState('')
  const [project, setProject] = useState(projects[0]?.id || '')
  const [people, setPeople] = useState([])
  const [priority, setPriority] = useState('Medium')
  const [due, setDue] = useState('')
  const [err, setErr] = useState('')
  const toggle = (id) => setPeople((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const submit = (e) => {
    e.preventDefault()
    const t = title.trim()
    if (!t) return setErr('Write what needs doing.')
    if (t.length > 160) return setErr('Keep the task to 160 characters or fewer.')
    if (!people.length) return setErr('Assign it to at least one person.')
    if (!addTask({ title: t, project, people, priority, ...dueFields(due) })) return setErr('Your role can’t create tasks.')
    onAdded?.(`Task “${t}” added for ${people.length} ${people.length === 1 ? 'person' : 'people'} (demo only, resets on reload)`)
    onClose()
  }
  return (
    <form className="nt-form" onSubmit={submit} noValidate aria-label="New task">
      <Field label="Task *"><input value={title} maxLength={160} placeholder="e.g. Prepare festive reel storyboard" onChange={(e) => setTitle(e.target.value)} autoFocus /></Field>
      <div className="nt-row">
        <Field label="Project"><select value={project} onChange={(e) => { setProject(e.target.value); setAfter("") }}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Priority"><select value={priority} onChange={(e) => setPriority(e.target.value)}>{['High', 'Medium', 'Low'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Due"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
      </div>
      <fieldset className="nt-people"><legend>Assign to *</legend>
        {TEAM.map((m) => (
          <label key={m.id} className={`nt-chip${people.includes(m.id) ? ' is-on' : ''}`}>
            <input type="checkbox" checked={people.includes(m.id)} onChange={() => toggle(m.id)} />
            <span>{m.name.split(' ')[0]}<small>{m.role}</small></span>
          </label>
        ))}
      </fieldset>
      <div className="nt-foot">
        <button className="dp-pill" type="submit">Create task</button>
        <button className="dp-pill dp-pill--light" type="button" onClick={onClose}>Cancel</button>
        {err && <span className="md-err" role="alert">{err}</span>}
      </div>
    </form>
  )
}

// A client with no project yet can still get a task: it goes into a project called "General", made on save.
export function RealNewTask({ projects, clients = [], onProject, tasks = [], onSaved, onClose }) {
  const cname = (id) => clients.find((c) => c.id === id)?.name || ''
  const places = [
    ...projects.map((p) => [p.id, cname(p.client_id) ? `${cname(p.client_id)} · ${p.name}` : p.name]),
    ...clients.filter((c) => !projects.some((p) => p.client_id === c.id)).map((c) => [`general:${c.id}`, c.name]),
  ]
  const [people, setPeople] = useState([])
  useEffect(() => { portal.roster().then((r) => setPeople(r.people.map((x) => x.name))).catch(() => {}) }, [])
  const [after, setAfter] = useState('')
  const [title, setTitle] = useState('')
  const [project, setProject] = useState(places[0]?.[0] || '')
  const [assignee, setAssignee] = useState('')
  const [due, setDue] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const t = title.trim()
    if (!places.length) return setErr('Add a client first, on the Clients page.')
    if (!t) return setErr('Write what needs doing.')
    if (t.length > 160) return setErr('Keep the task to 160 characters or fewer.')
    if (assignee.trim().length > 80) return setErr('The name must be 80 characters or fewer.')
    setBusy(true); setErr('')
    try {
      let pid = project
      if (pid.startsWith('general:')) {
        const made = await portal.add('portal_projects', { client_id: pid.slice(8), name: 'General' })
        onProject?.(made); pid = made.id; setProject(pid)
      }
      onSaved(await portal.add('portal_tasks', { project_id: pid, title: t, assignee: assignee.trim(), due_on: due || null, after_id: after || null })); onClose() } catch (x) { setErr(friendly(x).text) } finally { setBusy(false) }
  }
  return (
    <form className="nt-form" onSubmit={submit} noValidate aria-label="New task">
      <Field label="Task *"><input value={title} maxLength={160} placeholder="e.g. Prepare festive reel storyboard" onChange={(e) => setTitle(e.target.value)} autoFocus /></Field>
      <div className="nt-row">
        <Field label="For"><select value={project} onChange={(e) => { setProject(e.target.value); setAfter("") }}>{places.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></Field>
        <Field label="Assign to"><><input list="nt-people" value={assignee} maxLength={80} placeholder="Name of the person" onChange={(e) => setAssignee(e.target.value)} /><datalist id="nt-people">{people.map((n) => <option key={n} value={n} />)}</datalist></></Field>
        <Field label="Due"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
      </div>
      {tasks.some((t) => t.project_id === project) && (
        <Field label="Starts after (optional)"><select value={after} onChange={(e) => setAfter(e.target.value)}><option value="">Nothing, can start now</option>{tasks.filter((t) => t.project_id === project).map((t) => <option key={t.id} value={t.id}>{t.title}{t.status === 'Done' ? ' (done)' : ''}</option>)}</select></Field>
      )}
      <div className="nt-foot">
        <button className="dp-pill" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Create task'}</button>
        <button className="dp-pill dp-pill--light" type="button" onClick={onClose}>Cancel</button>
        {err && <span className="md-err" role="alert">{err}</span>}
      </div>
    </form>
  )
}
