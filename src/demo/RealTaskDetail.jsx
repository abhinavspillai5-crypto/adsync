import { useEffect, useRef, useState } from 'react'
import { friendly, getSession, portal } from '../lib/supabase.js'
import { Badge } from './Pages.jsx'
import { MAX_TEAM, tierOf } from './agencySize.js'
import { REMINDER_TONE } from './chain.js'
import { ChainTrack, PickPeople } from './ChainParts.jsx'

// A real task opened up (signed-in agency). Same layout as the demo's, but every change is saved to the database and
// the database enforces the order: nobody can finish a step before the people before them, and the task closes itself.
export default function RealTaskDetail({ task, project, client, campaigns, steps, onChanged, onClose }) {
  const ref = useRef(null)
  const [desc, setDesc] = useState(task.description || '')
  const [notes, setNotes] = useState([])
  const [note, setNote] = useState('')
  const [ask, setAsk] = useState(null)
  const [why, setWhy] = useState('')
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
    try { await fn(); await onChanged() } catch (e) { setErr(friendly(e).text) } finally { setBusy(false) }
  }
  const taken = new Set(mine.map((x) => x.person.toLowerCase()))
  const options = roster.people.filter((p) => !taken.has(p.name.toLowerCase())).map((p) => ({ id: p.name, name: p.name, role: p.role }))
  const rowsFor = (names) => names.map((n, k) => ({ task_id: task.id, position: (mine[mine.length - 1]?.position || 0) + 1 + k, person: n }))
  const addNames = (names) => {
    const clean = names.map((n) => n.trim().slice(0, 80)).filter((n) => n && !taken.has(n.toLowerCase()))
    if (!clean.length) return
    if (mine.length + clean.length > MAX_TEAM) return setErr(`A task can have up to ${MAX_TEAM} people.`)
    run(async () => {
      await portal.addMany('portal_task_steps', rowsFor(clean))
      // The first time a task gets a team of two or more it starts as a chain; the switch below turns it off.
      if (mine.length < 2 && mine.length + clean.length >= 2 && !task.relay) await portal.change('portal_tasks', task.id, { relay: true })
    })
  }
  const done = mine.filter((s) => s.done_at)
  const prevStep = done[done.length - 1]
  const nextStep = cur ? mine[mine.indexOf(cur) + 1] : null
  const first = (n) => (n || '').split(' ')[0]
  const track = mine.map((s) => ({ key: s.id, label: first(s.person), state: !task.relay ? 'all' : s.done_at ? 'done' : s === cur ? 'up' : 'wait' }))
  const closeAsk = () => { setAsk(null); setWhy('') }
  const logNote = async (body) => {
    const s = await getSession()
    await portal.add('portal_task_notes', { task_id: task.id, body: body.slice(0, 300), author_name: (s?.user?.email || '').split('@')[0].slice(0, 80) })
    await loadNotes()
  }
  return (
    <div className="scrim" onClick={onClose}>
      <div ref={ref} className="dialog dp-dialog td" role="dialog" aria-modal="true" aria-labelledby="td-title" onClick={(e) => e.stopPropagation()}>
        <div className="dp-preview__head"><h2 id="td-title">{task.title}</h2><Badge>{task.status}</Badge></div>
        <p className="dp-muted td-meta">{client?.name || 'Client'} · {project?.name || 'Project'} · {task.due_on ? `due ${task.due_on}` : 'no due date'}</p>

        {task.client_step ? (
          <section className="nw is-client" aria-label="Client step">
            <h3>Waiting on {client?.name || 'the client'}</h3>
            <p>{task.status === 'Done' ? 'They have replied.' : 'They see this under “Waiting on you” in their portal once everything before it is done. The next step unlocks when they reply.'}</p>
            <ul className="td-notes">
              {rem.map((r, i) => <li key={r.id}><b>Reminder {i + 1}</b> {REMINDER_TONE[Math.min(i, REMINDER_TONE.length - 1)]} · {new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</li>)}
              {!rem.length && <li className="dp-muted">No reminders logged yet.</li>}
            </ul>
            {task.status !== 'Done' && (
              <div className="nw-acts">
                <button type="button" className="dp-pill" disabled={busy} onClick={() => run(() => portal.change('portal_tasks', task.id, { status: 'Done' }))}>Client has replied</button>
                <button type="button" className="dp-pill dp-pill--light" disabled={busy || rem.length >= 5} onClick={() => run(async () => { await portal.add('portal_task_reminders', { task_id: task.id }); setRem(await portal.loadReminders(task.id)) })}>Log a reminder</button>
              </div>
            )}
            <p>Reminders are only logged. Nothing is emailed.</p>
          </section>
        ) : (
          <>
            {mine.length > 0 && <ChainTrack steps={track} />}
            <section className={`nw${task.status === 'Done' ? ' is-done' : ''}`} aria-live="polite">
              {task.status === 'Done' ? (
                <><h3>All done</h3><p>{task.relay && mine.length > 1 ? 'Everyone finished their part.' : 'This task is complete.'}</p></>
              ) : task.relay && cur ? (
                <>
                  <h3>{first(cur.person)} is up</h3>
                  <p>{nextStep ? `When ${first(cur.person)} is done, ${first(nextStep.person)} is next.` : 'This is the last step. The task closes when it is done.'}</p>
                  {!ask && (
                    <div className="nw-acts">
                      <button type="button" className="dp-pill" disabled={busy} onClick={() => run(() => portal.change('portal_task_steps', cur.id, { done_at: new Date().toISOString() }))}>{first(cur.person)} is done</button>
                      {prevStep && <button type="button" className="dp-pill dp-pill--light" disabled={busy} onClick={() => setAsk('back')}>Send back to {first(prevStep.person)}</button>}
                      {options.length > 0 && <button type="button" className="dp-pill dp-pill--light" disabled={busy} onClick={() => setAsk('pass')}>Pass to someone else</button>}
                    </div>
                  )}
                  {ask === 'back' && (
                    <form className="nw-ask" onSubmit={(e) => { e.preventDefault(); run(async () => { await portal.change('portal_task_steps', prevStep.id, { done_at: null }); await logNote(`Sent back to ${first(prevStep.person)}${why.trim() ? `: ${why.trim()}` : ''}`); closeAsk() }) }}>
                      <label className="dp-muted" htmlFor="nw-why">What needs fixing? (optional)</label>
                      <input id="nw-why" value={why} maxLength={250} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. Crop is off on the right edge" autoFocus />
                      <div className="nw-acts"><button type="submit" className="dp-pill" disabled={busy}>Send back</button><button type="button" className="dp-pill dp-pill--light" onClick={closeAsk}>Cancel</button></div>
                    </form>
                  )}
                  {ask === 'pass' && (
                    <div className="nw-ask">
                      <label className="dp-muted" htmlFor="nw-why">Add a note for them (optional)</label>
                      <input id="nw-why" value={why} maxLength={250} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. You know this client better" />
                      <span className="dp-muted">Who should take {first(cur.person)}’s step?</span>
                      <PickPeople options={options} busy={busy} onPick={(o) => run(async () => { await portal.change('portal_task_steps', cur.id, { person: o.name.slice(0, 80) }); await logNote(`Passed to ${first(o.name)}${why.trim() ? `: ${why.trim()}` : ''}`); closeAsk() })} />
                      <div className="nw-acts"><button type="button" className="dp-pill dp-pill--light" onClick={closeAsk}>Cancel</button></div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h3>{mine.length > 1 ? 'Everyone works on this together' : mine.length === 1 ? `${first(mine[0].person)} is working on this` : 'Nobody is assigned yet'}</h3>
                  <p>{mine.length ? 'Mark it done when the work is finished.' : 'Add a person below to get started.'}</p>
                  {mine.length > 0 && <div className="nw-acts"><button type="button" className="dp-pill" disabled={busy} onClick={() => run(() => portal.change('portal_tasks', task.id, { status: 'Done' }))}>Mark task done</button></div>}
                </>
              )}
            </section>
          </>
        )}

        {tier !== 'solo' && !task.client_step && (
          <details className="td-sec" open={mine.length < 2}>
            <summary>People · {mine.length}</summary>
            <div>
              {mine.length > 0 && (
                <ul className="td-who-list">
                  {mine.map((s) => (
                    <li key={s.id}><b>{s.person}</b>{!s.done_at && s !== cur && <button type="button" className="dp-inline" disabled={busy} aria-label={`Remove ${s.person}`} onClick={() => run(() => portal.remove('portal_task_steps', s.id))}>Remove</button>}</li>
                  ))}
                </ul>
              )}
              <span className="dp-muted">Tap a name to add them{mine.length ? ' at the end of the line' : ''}</span>
              <PickPeople options={options} busy={busy} free onPick={(o) => addNames([o.name])} onAll={() => addNames(options.map((o) => o.name))} />
              {mine.length > 1 && (
                <label className="td-switch"><input type="checkbox" checked={Boolean(task.relay)} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { relay: e.target.checked }))} /> One after another (each waits for the one before)</label>
              )}
            </div>
          </details>
        )}
        {tier === 'solo' && <p className="dp-muted td-hint">You’re the only member of this workspace. Invite teammates to hand tasks to them.</p>}

        <details className="td-sec">
          <summary>Details</summary>
          <div>
            <label className="dp-muted" htmlFor="td-camp">Campaign</label>
            <select id="td-camp" className="td-text" value={task.campaign_id || ''} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { campaign_id: e.target.value || null }))}>
              <option value="">No campaign</option>
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label className="dp-muted" htmlFor="td-desc">About this task</label>
            <textarea id="td-desc" className="td-text" rows={3} maxLength={1000} value={desc} placeholder="What is this, and what does done look like?" onChange={(e) => setDesc(e.target.value)} />
            {desc !== (task.description || '') && <button type="button" className="dp-pill dp-pill--light td-save" disabled={busy} onClick={() => run(() => portal.change('portal_tasks', task.id, { description: desc }))}>Save</button>}
            <label className="td-switch"><input type="checkbox" checked={Boolean(task.client_step)} disabled={busy} onChange={(e) => run(() => portal.change('portal_tasks', task.id, { client_step: e.target.checked }))} /> This step is the client’s turn (they reply in their portal)</label>
          </div>
        </details>

        <details className="td-sec" open>
          <summary>Notes · {notes.length}</summary>
          <div>
            <ul className="td-notes">
              {notes.map((n) => <li key={n.id}><b>{n.author_name || 'Team'}</b> {n.body}</li>)}
              {!notes.length && <li className="dp-muted">No notes yet.</li>}
            </ul>
            <form className="td-add" onSubmit={(e) => { e.preventDefault(); const v = note.trim(); if (v) run(async () => { await logNote(v); setNote('') }) }}>
              <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Add a note or link" aria-label="Add a note" />
              <button type="submit" className="dp-pill" disabled={busy || !note.trim()}>Add</button>
            </form>
          </div>
        </details>
        {err && <p className="md-err" role="alert">{err}</p>}
        <div className="dialog__actions"><button type="button" className="btn btn--back btn--small" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
