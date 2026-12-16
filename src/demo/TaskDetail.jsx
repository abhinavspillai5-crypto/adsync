import { useEffect, useRef, useState } from 'react'
import { CAMPAIGNS, CLIENTS, PROJECTS, TEAM } from './data.js'
import { useDemo } from './store.jsx'
import { Badge } from './Pages.jsx'
import { REMINDER_TONE, clientOf, lateDays, slipDays } from './chain.js'
import { ChainTrack, PickPeople } from './ChainParts.jsx'

// A task opened up: what it is, who it is with and in what order, and the notes people add along the way.
// For a task handed over one person at a time, only the person whose turn it is can finish their step.
const who = (id) => TEAM.find((m) => m.id === id)
export default function TaskDetail({ id, onClose, notify, go }) {
  const { tasks, can, editTask, finishStep, addTaskNote, setTaskStatus, sendReminder, sendBack, passStep } = useDemo()
  const t = tasks.find((x) => x.id === id)
  const ref = useRef(null)
  const [desc, setDesc] = useState(t?.desc || '')
  const [note, setNote] = useState('')
  const [ask, setAsk] = useState(null) // 'back' | 'pass' while a hand-back or hand-on is being written
  const [why, setWhy] = useState('')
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
  const first = (pid) => who(pid)?.name.split(' ')[0] || ''
  const idx = cur ? t.people.indexOf(cur) : -1
  const prevId = done.length ? done[done.length - 1] : null
  const nextId = idx >= 0 ? t.people[idx + 1] : null
  const dirty = desc !== (t.desc || '')
  const free = TEAM.filter((m) => !t.people.includes(m.id)).map((m) => ({ id: m.id, name: m.name, role: m.role }))
  const steps = t.people.map((pid) => ({ key: pid, label: first(pid), state: !t.relay ? 'all' : done.includes(pid) ? 'done' : pid === cur ? 'up' : 'wait' }))
  const closeAsk = () => { setAsk(null); setWhy('') }
  return (
    <div className="scrim" onClick={onClose}>
      <div ref={ref} className="dialog dp-dialog td" role="dialog" aria-modal="true" aria-labelledby="td-title" onClick={(e) => e.stopPropagation()}>
        <div className="dp-preview__head"><h2 id="td-title">{t.title}</h2><Badge>{t.status}</Badge></div>
        <p className="dp-muted td-meta">
          {client?.name || 'Client'}{camp ? ` · ${camp.name}` : ''} · <button type="button" className="dp-inline" onClick={() => { onClose(); go?.(`projects/${t.project}`) }}>{proj?.name || 'Project'}</button> · due {t.due}
        </p>

        {t.client ? (
          <section className="nw is-client" aria-label="Client step">
            <h3>Waiting on {clientOf(t)?.name || 'the client'}</h3>
            <p>{t.status === 'Done' ? 'They have replied.' : t.dueKey < 0 ? `Their reply is ${lateDays(t)} ${lateDays(t) === 1 ? 'day' : 'days'} late. Every step after this one moves by the same time until they reply.` : `We need their reply by ${t.due}.`}</p>
            <ul className="td-notes">
              {(t.reminders || []).map((r) => <li key={r.n}><b>Reminder {r.n}</b> {REMINDER_TONE[Math.min(r.n - 1, REMINDER_TONE.length - 1)]} · {r.day}</li>)}
              {!(t.reminders || []).length && <li className="dp-muted">No reminders sent yet.</li>}
            </ul>
            {edit && t.status !== 'Done' && (
              <div className="nw-acts">
                <button type="button" className="dp-pill" data-autofocus onClick={() => { setTaskStatus(t.id, 'Done'); notify?.('Client reply recorded. The next step is up (demo)') }}>Client has replied</button>
                <button type="button" className="dp-pill dp-pill--light" disabled={(t.reminders || []).length >= 5} onClick={() => { if (sendReminder(t.id)) notify?.(`Reminder ${(t.reminders || []).length + 1} logged (demo: nothing is sent)`) }}>Send a reminder</button>
              </div>
            )}
            {slipDays(t) > 0 && <p>Reminders are only logged in this demo. Real sending needs an email service.</p>}
          </section>
        ) : (
          <>
            {t.people.length > 0 && <ChainTrack steps={steps} />}
            <section className={`nw${t.status === 'Done' ? ' is-done' : ''}`} aria-live="polite">
              {t.status === 'Done' ? (
                <><h3>All done</h3><p>{t.relay && t.people.length > 1 ? 'Everyone finished their part.' : 'This task is complete.'}</p></>
              ) : t.relay && cur ? (
                <>
                  <h3>{first(cur)} is up</h3>
                  <p>{nextId ? `When ${first(cur)} is done, ${first(nextId)} is next.` : 'This is the last step. The task closes when it is done.'}</p>
                  {edit && !ask && (
                    <div className="nw-acts">
                      <button type="button" className="dp-pill" data-autofocus onClick={() => { if (finishStep(t.id, cur)) notify?.(`${first(cur)} finished${nextId ? `. ${first(nextId)} is up` : '. Task complete'} (demo)`) }}>{first(cur)} is done</button>
                      {prevId && <button type="button" className="dp-pill dp-pill--light" onClick={() => setAsk('back')}>Send back to {first(prevId)}</button>}
                      {free.length > 0 && <button type="button" className="dp-pill dp-pill--light" onClick={() => setAsk('pass')}>Pass to someone else</button>}
                    </div>
                  )}
                  {ask === 'back' && (
                    <form className="nw-ask" onSubmit={(e) => { e.preventDefault(); if (sendBack(t.id, why)) { notify?.(`Sent back to ${first(prevId)} (demo)`); closeAsk() } }}>
                      <label className="dp-muted" htmlFor="nw-why">What needs fixing? (optional)</label>
                      <input id="nw-why" value={why} maxLength={300} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. Crop is off on the right edge" autoFocus />
                      <div className="nw-acts"><button type="submit" className="dp-pill">Send back</button><button type="button" className="dp-pill dp-pill--light" onClick={closeAsk}>Cancel</button></div>
                    </form>
                  )}
                  {ask === 'pass' && (
                    <div className="nw-ask">
                      <label className="dp-muted" htmlFor="nw-why">Add a note for them (optional)</label>
                      <input id="nw-why" value={why} maxLength={300} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. You know this client better" />
                      <span className="dp-muted">Who should take {first(cur)}’s step?</span>
                      <PickPeople options={free} onPick={(o) => { if (passStep(t.id, o.id, why)) { notify?.(`${first(cur)}’s step passed to ${o.name.split(' ')[0]} (demo)`); closeAsk() } }} />
                      <div className="nw-acts"><button type="button" className="dp-pill dp-pill--light" onClick={closeAsk}>Cancel</button></div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h3>{t.people.length > 1 ? 'Everyone works on this together' : t.people.length === 1 ? `${first(t.people[0])} is working on this` : 'Nobody is assigned yet'}</h3>
                  <p>{t.people.length ? 'Mark it done when the work is finished.' : 'Add a person below to get started.'}</p>
                  {edit && t.people.length > 0 && <div className="nw-acts"><button type="button" className="dp-pill" data-autofocus onClick={() => setTaskStatus(t.id, 'Done')}>Mark task done</button></div>}
                </>
              )}
            </section>
          </>
        )}

        <details className="td-sec" open={!t.client && t.people.length < 2}>
          <summary>People · {t.people.length}</summary>
          <div>
            {!t.client && t.people.length > 0 && (
              <ul className="td-who-list">
                {t.people.map((pid) => (
                  <li key={pid}><span><b>{who(pid)?.name}</b> <small className="dp-muted">{who(pid)?.role}</small></span>
                    {edit && !done.includes(pid) && pid !== cur && <button type="button" className="dp-inline" aria-label={`Remove ${who(pid)?.name}`} onClick={() => editTask(t.id, { desc: t.desc || '', people: t.people.filter((x) => x !== pid) })}>Remove</button>}
                  </li>
                ))}
              </ul>
            )}
            {edit && !t.client && (
              <>
                <span className="dp-muted">Tap a name to add them{t.people.length ? ' at the end of the line' : ''}</span>
                <PickPeople options={free} onPick={(o) => editTask(t.id, { desc: t.desc || '', people: [...t.people, o.id] })} onAll={() => editTask(t.id, { desc: t.desc || '', people: [...t.people, ...free.map((m) => m.id)] })} />
              </>
            )}
            {edit && t.people.length > 1 && (
              <label className="td-switch"><input type="checkbox" checked={Boolean(t.relay)} onChange={(e) => editTask(t.id, { desc: t.desc || '', relay: e.target.checked })} /> One after another (each waits for the one before)</label>
            )}
          </div>
        </details>

        <details className="td-sec" open={!t.desc}>
          <summary>About this task</summary>
          <div>
            <textarea className="td-text" rows={3} maxLength={1000} value={desc} disabled={!edit} placeholder="What is this, and what does done look like?" onChange={(e) => setDesc(e.target.value)} />
            {edit && dirty && <button type="button" className="dp-pill dp-pill--light td-save" onClick={() => { if (editTask(t.id, { desc })) notify?.('Saved (demo)') }}>Save</button>}
          </div>
        </details>

        <details className="td-sec" open>
          <summary>Notes · {(t.notes || []).length}</summary>
          <div>
            <ul className="td-notes">
              {(t.notes || []).map((n, i) => <li key={i}><b>{who(n.by)?.name.split(' ')[0] || 'Team'}</b> {n.text}</li>)}
              {!(t.notes || []).length && <li className="dp-muted">No notes yet.</li>}
            </ul>
            {edit && (
              <form className="td-add" onSubmit={(e) => { e.preventDefault(); if (addTaskNote(t.id, note)) setNote('') }}>
                <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Add a note or link" aria-label="Add a note" />
                <button type="submit" className="dp-pill" disabled={!note.trim()}>Add</button>
              </form>
            )}
          </div>
        </details>
        <div className="dialog__actions"><button type="button" className="btn btn--back btn--small" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
