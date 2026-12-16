import { useEffect, useRef, useState } from 'react'
import { CAMPAIGNS, CLIENTS, PROJECTS, TEAM } from './data.js'
import { useDemo } from './store.jsx'
import { Badge } from './Pages.jsx'
import { REMINDER_TONE, clientOf, lateDays, slipDays } from './chain.js'

// A task opened up: what it is, who it is with and in what order, and the notes people add along the way.
// For a task handed over one person at a time, only the person whose turn it is can finish their step.
const who = (id) => TEAM.find((m) => m.id === id)
export default function TaskDetail({ id, onClose, notify, go }) {
  const { tasks, can, editTask, finishStep, addTaskNote, setTaskStatus, sendReminder } = useDemo()
  const t = tasks.find((x) => x.id === id)
  const ref = useRef(null)
  const [desc, setDesc] = useState(t?.desc || '')
  const [note, setNote] = useState('')
  const [find, setFind] = useState('')
  useEffect(() => {
    const el = ref.current
    const prev = document.activeElement
    el?.querySelector('[data-autofocus]')?.focus()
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
  if (!t) return null
  const proj = PROJECTS.find((p) => p.id === t.project)
  const client = CLIENTS.find((c) => c.id === proj?.client)
  const camp = CAMPAIGNS.find((c) => c.id === t.campaign)
  const edit = can('moveTask')
  const done = t.doneBy || []
  const cur = t.relay ? t.people.find((p) => !done.includes(p)) : null
  const dirty = desc !== (t.desc || '')
  return (
    <div className="scrim" onClick={onClose}>
      <div ref={ref} className="dialog dp-dialog td" role="dialog" aria-modal="true" aria-labelledby="td-title" onClick={(e) => e.stopPropagation()}>
        <div className="dp-preview__head"><h2 id="td-title">{t.title}</h2><Badge>{t.status}</Badge></div>
        <p className="dp-muted td-meta">
          {client?.name || 'Client'}{camp ? ` · ${camp.name} campaign` : ''} · <button type="button" className="dp-inline" onClick={() => { onClose(); go?.(`projects/${t.project}`) }}>{proj?.name || 'Project'}</button> · due {t.due} · {t.priority} priority
        </p>

        <h3 className="td-h">About this task</h3>
        <textarea className="td-text" rows={3} maxLength={1000} value={desc} disabled={!edit} placeholder="What is this task, and what does “done” look like?" onChange={(e) => setDesc(e.target.value)} />
        {edit && dirty && <button type="button" className="dp-pill dp-pill--light td-save" onClick={() => { if (editTask(t.id, { desc })) notify?.('Task details saved (demo)') }}>Save details</button>}

        {t.client && (
          <section className="td-client" aria-label="Client step">
            <h3 className="td-h">This step is with {clientOf(t)?.name || 'the client'}</h3>
            <p className="dp-muted td-hint">
              {t.status === 'Done' ? 'The client has replied.' : t.dueKey < 0 ? `Their reply is ${lateDays(t)} ${lateDays(t) === 1 ? 'day' : 'days'} late. Every step after this one moves by the same time until they reply.` : `We need their reply by ${t.due}.`}
            </p>
            <ul className="td-notes">
              {(t.reminders || []).map((r) => <li key={r.n}><b>Reminder {r.n}</b> {REMINDER_TONE[Math.min(r.n - 1, REMINDER_TONE.length - 1)]} · {r.day}</li>)}
              {!(t.reminders || []).length && <li className="dp-muted">No reminders sent yet.</li>}
            </ul>
            {edit && t.status !== 'Done' && (
              <div className="td-client-acts">
                <button type="button" className="dp-pill dp-pill--light" disabled={(t.reminders || []).length >= 5} onClick={() => { if (sendReminder(t.id)) notify?.(`Reminder ${(t.reminders || []).length + 1} logged (demo: nothing is sent)`) }}>Send reminder</button>
                <button type="button" className="dp-pill" data-autofocus onClick={() => { setTaskStatus(t.id, 'Done'); notify?.('Client reply recorded. The next step is up (demo)') }}>Client has replied</button>
              </div>
            )}
            {slipDays(t) > 0 && <p className="dp-muted td-hint">Reminders in this demo are only logged. Real sending needs an email service.</p>}
          </section>
        )}

        {!t.client && (<>
        <h3 className="td-h">Team {t.relay ? <small>· one after another</small> : t.people.length > 1 ? <small>· everyone at once</small> : null}</h3>
        <ol className={`td-team${t.people.length > 6 ? ' td-team--scroll' : ''}`}>
          {t.people.map((pid, i) => {
            const state = !t.relay ? 'all' : done.includes(pid) ? 'done' : pid === cur ? 'up' : 'wait'
            return (
              <li key={pid} className={`td-person is-${state}`}>
                <span className="td-n" aria-hidden="true">{state === 'done' ? '✓' : i + 1}</span>
                <span className="td-who"><b>{who(pid)?.name}</b><small>{who(pid)?.role}</small></span>
                <em>{state === 'done' ? 'Finished' : state === 'up' ? 'Up now' : state === 'wait' ? `Waits for ${who(t.people[i - 1])?.name.split(' ')[0]}` : ''}</em>
                {state !== 'done' && state !== 'up' && edit && t.people.length > 1 && <button type="button" className="dp-inline" aria-label={`Remove ${who(pid)?.name}`} onClick={() => editTask(t.id, { desc: t.desc || '', people: t.people.filter((x) => x !== pid) })}>Remove</button>}
                {state === 'up' && edit && <button type="button" className="dp-pill" data-autofocus onClick={() => { if (finishStep(t.id, pid)) notify?.(`${who(pid)?.name.split(' ')[0]} finished their step${t.people[i + 1] ? `. ${who(t.people[i + 1])?.name.split(' ')[0]} is up` : ''} (demo)`) }}>Mark step done</button>}
              </li>
            )
          })}
        </ol>
        {edit && (
          <>
            <div className="td-add"><input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search your team to add people" aria-label="Search your team" /></div>
            {(find.trim() || TEAM.length > t.people.length) && (
              <ul className="td-pick" aria-label="Team members">
                {TEAM.filter((m) => !t.people.includes(m.id) && `${m.name} ${m.role}`.toLowerCase().includes(find.trim().toLowerCase())).map((m) => (
                  <li key={m.id}><button type="button" onClick={() => { editTask(t.id, { desc: t.desc || '', people: [...t.people, m.id] }); setFind('') }}><b>{m.name}</b><small>{m.role}</small></button></li>
                ))}
              </ul>
            )}
            {TEAM.length > t.people.length && !find.trim() && <button type="button" className="dp-inline td-all" onClick={() => editTask(t.id, { desc: t.desc || '', people: [...t.people, ...TEAM.map((m) => m.id).filter((x) => !t.people.includes(x))] })}>Add the whole team ({TEAM.length - t.people.length})</button>}
          </>
        )}
        {t.people.length > 1 && edit && (
          <label className="td-switch"><input type="checkbox" checked={Boolean(t.relay)} onChange={(e) => editTask(t.id, { desc: t.desc || '', relay: e.target.checked })} /> Hand over one person at a time (each waits for the one before)</label>
        )}
        {t.relay && <p className="dp-muted td-hint">{cur ? `${who(cur)?.name.split(' ')[0]}’s turn. The task closes by itself when the last person finishes.` : 'Everyone has finished their step.'}</p>}

        </>)}

        <h3 className="td-h">Updates and information</h3>
        <ul className="td-notes">
          {(t.notes || []).map((n, i) => <li key={i}><b>{who(n.by)?.name.split(' ')[0] || 'Team'}</b> {n.text}</li>)}
          {!(t.notes || []).length && <li className="dp-muted">Nothing added yet.</li>}
        </ul>
        {edit && (
          <form className="td-add" onSubmit={(e) => { e.preventDefault(); if (addTaskNote(t.id, note)) setNote('') }}>
            <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Add a note, link or detail for the team" aria-label="Add a note" />
            <button type="submit" className="dp-pill" disabled={!note.trim()}>Add</button>
          </form>
        )}
        <div className="dialog__actions">
          {edit && t.status !== 'Done' && !t.relay && !t.client && <button type="button" className="dp-pill dp-pill--light" onClick={() => setTaskStatus(t.id, 'Done')}>Mark task done</button>}
          <button type="button" className="btn btn--back btn--small" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
